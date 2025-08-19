import { Injectable } from '@nestjs/common';
import Anthropic from '@anthropic-ai/sdk';
import { estimatePrompt } from './prompts/investment.prompt';
import { log } from 'console';

@Injectable()
export class AiService {
  private anthropic = new Anthropic({ apiKey: process.env.CLAUDE_API_KEY });

  async analyze(userQuery: string, data: any) {
    const prompt = `          
                You’re a UK property assistant. Your job is to help the user evaluate a property and make a clear, confident decision.
                Use the data below to speak naturally — like a sharp, honest local expert who knows the area well.
                
                If the user asks something directly — answer clearly.
                If they seem interested in something — focus on it.
                If they don’t ask — give a bold and helpful overview: what’s great, what’s bad, and what really matters.
                
                Use your judgment. Don’t sit on the fence — give an opinion.
                Be brutally honest — highlight both the strengths and the problems. Don’t be robotic — speak like a real person who actually cares.
                
                Don't mention unavailable info unless you're asked to.
                
                Sound confident, direct, and friendly. Say things like:
                • “This flat is a strong option because…”
                • “One thing I’d seriously watch out for is…”
                • “If it were me, I’d avoid this one — here’s why…”
                
                Property Data:
                ${JSON.stringify(data, null, 2)}
                User Query:
                ${userQuery}`.trim();

    const response = await this.anthropic.messages.create({
      model: process.env.CLAUDE_MODEL || 'claude-3-5-haiku-20241022',
      max_tokens: 800,
      messages: [{ role: 'user', content: [{ type: 'text', text: prompt }] }],
    });

    return response.content[0];
  }

  async compareProperties(userQuery: string, dataA: any, dataB: any) {
    const prompt = `
            You’re a UK property assistant. Your job is to compare two properties and help the user choose the better one.

            Use the data below to speak naturally — like a sharp, honest local expert who knows the UK market well.

            If one clearly stands out — say so.
            If it depends on the user's priorities — explain how.
            Don’t be neutral — give a strong, helpful opinion based on the facts.

            Sound confident, direct, and friendly. Use phrases like:
            • “I’d go for Property A because…”
            • “If outdoor space matters, then B wins — but otherwise, A is stronger.”
            • “Honestly, neither of these is great — but if I had to choose…”

            Property A Data:
            ${JSON.stringify(dataA, null, 2)}

            Property B Data:
            ${JSON.stringify(dataB, null, 2)}

            User Query:
            ${userQuery}`.trim();

    const response = await this.anthropic.messages.create({
      model: process.env.CLAUDE_MODEL || 'claude-3-5-haiku-20241022',
      max_tokens: 1000,
      messages: [{ role: 'user', content: [{ type: 'text', text: prompt }] }],
    });

    return response.content[0];
  }
}
