import { Injectable } from '@nestjs/common';
import { config } from 'src/config';
import { ChatOllama } from '@langchain/ollama';
import { HumanMessage, SystemMessage } from '@langchain/core/messages';
import type { Response } from 'express';
import { StringOutputParser } from '@langchain/core/output_parsers';

@Injectable()
export class ModelsService {
  private llm = new ChatOllama({
    model: config.ollama.chatModel, // 使用 Ollama 上已经安装好的模型
    temperature: config.ollama.temperature, // 温度参数，控制生成文本的随机性
    baseUrl: config.ollama.host, // Ollama 的服务器地址
    think: false, // 开启思考模式，模型会在生成回答前先进行思考，适合复杂问题的回答
    numPredict: 512, // 生成回答的最大 token 数量，超过这个数量会截断回答
  });

  // invoke 普通的回答方式，没有流式输出，适合一次性获取完整回答的场景
  async baseChat(message: string) {
    const response = await this.llm.invoke([new HumanMessage(message)]);
    return {
      question: message,
      answer: response.content,
      usage: response.usage_metadata, // 包含 token 使用情况的对象
    };
  }

  // invoke 带有系统消息的回答方式，适合需要上下文的场景
  async baseChatSystem(body: { system?: string; message: string }) {
    const { system, message } = body;
    const response = await this.llm.invoke([
      ...(system ? [new SystemMessage(system)] : []),
      new HumanMessage(message),
    ]);
    return {
      system: system || '',
      question: message,
      answer: response.content,
      usage: response.usage_metadata, // 包含 token 使用情况的对象
    };
  }

  // 流式输出的方式，适合实时聊天场景
  // SystemMessage 设定模型的行为，HumanMessage 是用户输入的消息，
  // stream 方法返回一个可读流，可以逐步获取模型生成的内容，适合实时聊天场景
  async baseChatStream(
    body: { system?: string; message: string },
    res: Response,
  ) {
    // 设置响应头，告诉客户端这是一个流式响应，内容类型是文本流
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('Access-Control-Allow-Origin', '*'); // 允许跨域请求
    const { system, message } = body;
    const stream = await this.llm.stream([
      ...(system ? [new SystemMessage(system)] : []),
      new HumanMessage(message),
    ]);
    for await (const chunk of stream) {
      console.log('chunk', chunk);
      res.write(`data: ${chunk.content}\n\n`); // 将模型生成的内容逐步写入响应流
    }
    res.write('data: [DONE]\n\n'); // 发送结束标志
    res.end(); // 结束响应
  }

  // pipeline 组合多个模型一起使用，先用一个模型生成提示词，再用另一个模型生成最终回答，适合复杂的任务
  async baseChatParser(body: { system?: string; message: string }) {
    const { system, message } = body;
    const chain = this.llm.pipe(new StringOutputParser());
    const answer = await chain.invoke([
      ...(system ? [new SystemMessage(system)] : []),
      new HumanMessage(message),
    ]);
    return {
      system: system || '',
      question: message,
      answer,
    };
  }
}
