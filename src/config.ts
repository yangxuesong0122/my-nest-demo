export const config = {
  ollama: {
    // 这里的 host 是 Ollama 的 API 地址，默认是 http://localhost:11434，如果你部署在其他地方，请修改为对应的地址
    host: 'http://localhost:11434',
    // 这里的 chatModel 是 Ollama 上已经安装好的模型，如果你使用其他模型，请修改为对应的名称
    chatModel: 'qwen3.5:0.8b',
    embeddingModel: 'mxbai-embed-large:latest',
    // 这里的 temperature 是 温度参数，如果你希望模型生成更随机的回答，可以调高这个值，反之则调低
    temperature: 0.3,
  },
};
