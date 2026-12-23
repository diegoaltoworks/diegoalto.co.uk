import { describe, expect, it } from "vitest";
import { groups } from "@/components/Template/Header/Command.links";

const digits = (s: string) => s.replace(/\D/g, "");

describe("Command links", () => {
	it("calls the same number as WhatsApp", () => {
		const { Call, WhatsApp } = groups.Contact;
		expect(Call.link).toMatch(/^tel:\+/);
		expect(digits(Call.link)).toBe(digits(WhatsApp.link));
	});
});
