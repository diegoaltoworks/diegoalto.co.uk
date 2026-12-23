import { beforeEach, describe, expect, it, vi } from "vitest";

const prisma = vi.hoisted(() => ({
	chat: { create: vi.fn(), findFirst: vi.fn() },
	message: { create: vi.fn(), findMany: vi.fn() },
}));
vi.mock("@/utils/prisma/client", () => ({ prisma }));

import { createCaller } from "@/utils/trpc/appRouter";

const as = (userId: string | null) => createCaller({ auth: { userId } as any });
const chat = { id: "chat-ann", userId: "ann" };
const message = {
	id: "m1",
	text: "hi",
	sender: "user",
	userId: "ann",
	chatId: chat.id,
	createdAt: new Date(),
	updatedAt: new Date(),
};
// What an old or tampered client could still send.
const claimAnn = (input: object) => ({ ...input, userId: "ann" }) as any;

beforeEach(() => {
	vi.resetAllMocks();
	prisma.chat.create.mockResolvedValue({ id: "new" });
	prisma.message.create.mockResolvedValue({ id: "m2" });
	prisma.message.findMany.mockResolvedValue([message]);
	prisma.chat.findFirst.mockImplementation(async ({ where }: any) =>
		where.id === chat.id && where.userId === chat.userId ? chat : null,
	);
});

describe("chat ownership", () => {
	it("creates a chat for the signed-in user, whatever the input says", async () => {
		await as("bob").chat.create(claimAnn({ title: "x" }));
		expect(prisma.chat.create.mock.calls[0][0].data.userId).toBe("bob");
	});

	it("lets the owner load and send", async () => {
		const ann = as("ann");
		const input = { chatId: chat.id };
		expect((await ann.chat.load(input)).messages).toHaveLength(1);
		expect((await ann.message.load(input)).messages).toHaveLength(1);
		await ann.message.send({ ...input, text: "hello" });
		expect(prisma.message.create.mock.calls[0][0].data.userId).toBe("ann");
	});

	it("does not load another user's chat", async () => {
		const bob = as("bob");
		const input = claimAnn({ chatId: chat.id });
		await expect(bob.chat.load(input)).rejects.toThrow("Chat not found");
		await expect(bob.message.load(input)).rejects.toThrow("Chat not found");
		expect(prisma.message.findMany).not.toHaveBeenCalled();
	});

	it("does not write to another user's chat", async () => {
		await expect(
			as("bob").message.send(claimAnn({ chatId: chat.id, text: "x" })),
		).rejects.toThrow("Chat not found");
		expect(prisma.message.create).not.toHaveBeenCalled();
	});

	it("rejects signed-out calls", async () => {
		const out = as(null);
		const unauthorized = { code: "UNAUTHORIZED" };
		const input = { chatId: chat.id };
		await expect(out.chat.create({ title: "x" })).rejects.toMatchObject(
			unauthorized,
		);
		await expect(out.chat.load(input)).rejects.toMatchObject(unauthorized);
		await expect(out.message.load(input)).rejects.toMatchObject(unauthorized);
		await expect(
			out.message.send({ ...input, text: "x" }),
		).rejects.toMatchObject(unauthorized);
	});
});
