import { NextResponse } from "next/server";
import { z } from "zod";

import { runAgent } from "@/lib/agent";
import type { AgentMode, SocialPlatform } from "@/lib/types";

const agentModes = ["image", "video"] as const satisfies readonly AgentMode[];
const socialPlatforms = ["instagram", "facebook", "tiktok", "youtube", "linkedin", "x"] as const satisfies readonly SocialPlatform[];

const requestSchema = z.object({
  prompt: z.string().min(10, "Prompt must be at least 10 characters"),
  caption: z.string().max(500).optional(),
  modes: z.array(z.enum(agentModes)).nonempty(),
  platforms: z.array(z.enum(socialPlatforms)),
  autoPublish: z.boolean().optional().default(true),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const payload = requestSchema.parse(body);

    const result = await runAgent({
      prompt: payload.prompt,
      caption: payload.caption,
      modes: payload.modes,
      platforms: payload.platforms,
      autoPublish: payload.autoPublish,
    });

    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ message: "Invalid input", issues: error.issues }, { status: 422 });
    }

    console.error("Agent workflow failed", error);
    return NextResponse.json({ message: "Agent workflow failed" }, { status: 500 });
  }
}
