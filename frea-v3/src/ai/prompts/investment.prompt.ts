export const estimatePrompt = (data: any, question: string): string => {
  return `
You are an AI assistant helping a user analyze a property's investment potential.
Data:
${JSON.stringify(data, null, 2)}

Question:
${question}

Give a clear, detailed answer.
`;
};
