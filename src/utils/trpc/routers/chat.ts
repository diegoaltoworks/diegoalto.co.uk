import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { publicProcedure, protectedProcedure, router } from "@/utils/trpc/app";
import { UUID } from "@/lib/uuid";
import { prisma } from "@/utils/prisma/client";

// The owner always comes from the session, never from the request.
const findOwnChat = async (chatId: string, userId: string) => {
	const chat = await prisma.chat.findFirst({ where: { id: chatId, userId } });
	if (!chat) {
		throw new TRPCError({ code: "NOT_FOUND", message: "Chat not found" });
	}
	return chat;
};

export const chatRouter = router({
	chat: router({
		status: publicProcedure
			.input(z.void())
			.output(z.object({ online: z.boolean() }))
			.query(() => {
				//TODO: online indicator
				return { online: false };
			}),
		start: protectedProcedure
			.input(z.void())
			.output(z.object({ chatId: z.string() }))
			.query(() => {
				return { chatId: UUID() };
			}),
		create: protectedProcedure
			.input(
				z.object({
					id: z.string().optional(),
					title: z.string(),
				}),
			)
			.output(z.object({ chatId: z.string() }))
			.mutation(async (opts) => {
				const { input, ctx } = opts;
				const result = await prisma.chat.create({
					data: {
						id: input.id || UUID(),
						title: "Chat started at " + new Date().toLocaleString(),
						userId: ctx.auth.userId,
						// createdAt: new Date(), // Remove this line as it is not a known property
					},
				});
				return { chatId: result.id };
			}),
		load: protectedProcedure
			.input(
				z.object({
					chatId: z.string(),
				}),
			)
			.output(
				z.object({
					messages: z.array(
						z.object({
							id: z.string(),
							text: z.string(),
							sender: z.string(),
							userId: z.string(),
							chatId: z.string(),
							chat: z.any(),
							createdAt: z.date(),
							updatedAt: z.date(),
						}),
					),
				}),
			)
			.query(async (opts) => {
				const { input, ctx } = opts;
				await findOwnChat(input.chatId, ctx.auth.userId);
				const messages = await prisma.message.findMany({
					where: { chatId: input.chatId },
				});
				return { messages };
			}),
	}),
	message: router({
		send: protectedProcedure
			.input(
				z.object({
					chatId: z.string(),
					text: z.string(),
					sender: z.string().optional(),
				}),
			)
			.mutation(async (opts) => {
				const { input, ctx } = opts;
				await findOwnChat(input.chatId, ctx.auth.userId);
				const result = await prisma.message.create({
					data: {
						text: input.text,
						sender: input.sender || "user",
						userId: ctx.auth.userId,
						chat: { connect: { id: input.chatId } },
					},
				});
				return { chatId: input.chatId, messageId: result.id };
			}),
		load: protectedProcedure
			.input(
				z.object({
					chatId: z.string(),
				}),
			)
			.output(
				z.object({
					messages: z.array(
						z.object({
							id: z.string(),
							text: z.string(),
							sender: z.string(),
							userId: z.string(),
							chatId: z.string(),
							chat: z.any(),
							createdAt: z.date(),
							updatedAt: z.date(),
						}),
					),
				}),
			)
			.query(async (opts) => {
				const { input, ctx } = opts;
				await findOwnChat(input.chatId, ctx.auth.userId);
				const messages = await prisma.message.findMany({
					where: { chatId: input.chatId },
				});
				return { messages };
			}),
	}),
});
