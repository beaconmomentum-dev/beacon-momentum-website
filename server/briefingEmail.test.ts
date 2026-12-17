import { describe, expect, it, vi } from "vitest";
import {
  BRIEFING_ATTRIBUTION,
  BRIEFING_DOWNLOADS,
} from "../shared/briefingDownloads";
import {
  buildBriefingDeliveryMessage,
  sendBriefingDelivery,
} from "./briefingEmail";

describe("Briefing SendGrid delivery", () => {
  it("builds a transactional message with a safe fallback greeting and no promotion", () => {
    const message = buildBriefingDeliveryMessage("outage-plan", {
      email: "person@example.com",
    });

    expect(message.to).toBe("person@example.com");
    expect(message.from).toEqual({
      email: "support@beaconmomentum.com",
      name: "Beacon Momentum",
    });
    expect(message.replyTo).toBe("support@beaconmomentum.com");
    expect(message.subject).toBe("Your One-Page Outage Plan is ready");
    expect(message.text).toContain("Hi there,");
    expect(message.text).toContain(
      "https://beaconmomentum.com/downloads/outage-plan",
    );
    expect(message.text).toContain("When the Lights Blink");
    expect(message.html).toContain("Privacy Policy");
    expect(message.html).toContain(BRIEFING_ATTRIBUTION);
    expect(message.text).not.toMatch(
      /field kit|the watch|beacon labs|\$37|highlevel/i,
    );
    expect(message.text).not.toContain("briefing-updates-allowed");
  });

  it("builds the Define Your Freedom message from the registry", () => {
    const message = buildBriefingDeliveryMessage("define-your-freedom", {
      email: "person@example.com",
      firstName: "Mira",
    });

    expect(message.subject).toBe(
      BRIEFING_DOWNLOADS["define-your-freedom"].emailSubject,
    );
    expect(message.text).toContain("Hi Mira,");
    expect(message.text).toContain(
      "https://beaconmomentum.com/downloads/define-your-freedom",
    );
    expect(message.text).toContain("not financial or investment advice");
  });

  it("uses a server-provided sender identity and escapes a first name in HTML", () => {
    const message = buildBriefingDeliveryMessage(
      "define-your-freedom",
      { email: "person@example.com", firstName: "Mira <Lee>" },
      { fromEmail: "deliver@beaconmomentum.com", fromName: "Beacon Delivery" },
    );

    expect(message.from).toEqual({
      email: "deliver@beaconmomentum.com",
      name: "Beacon Delivery",
    });
    expect(message.html).toContain("Mira &lt;Lee&gt;");
    expect(message.html).not.toContain("Mira <Lee>");
  });

  it("fails closed when SendGrid is unavailable", async () => {
    await expect(
      sendBriefingDelivery(
        "outage-plan",
        { email: "person@example.com" },
        { apiKey: "", sendGridClient: { setApiKey: vi.fn(), send: vi.fn() } },
      ),
    ).rejects.toThrow("sendgrid_not_configured");
  });

  it("sends only the built transactional message through the server-side client", async () => {
    const setApiKey = vi.fn();
    const send = vi.fn().mockResolvedValue([{ statusCode: 202 }]);

    await sendBriefingDelivery(
      "outage-plan",
      { email: "person@example.com", firstName: "Mira" },
      {
        apiKey: "test-server-key",
        sendGridClient: { setApiKey, send },
      },
    );

    expect(setApiKey).toHaveBeenCalledWith("test-server-key");
    expect(send).toHaveBeenCalledWith(
      expect.objectContaining({
        to: "person@example.com",
        subject: "Your One-Page Outage Plan is ready",
      }),
    );
  });
});
