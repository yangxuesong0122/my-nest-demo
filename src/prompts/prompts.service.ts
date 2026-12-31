import { ChatOllama } from '@langchain/ollama';
import { Injectable } from '@nestjs/common';
import { config } from 'src/config';
import { HumanMessage, SystemMessage } from '@langchain/core/messages';
import {
  ChatPromptTemplate,
  FewShotPromptTemplate,
  PromptTemplate,
} from '@langchain/core/prompts';
import { StringOutputParser } from '@langchain/core/output_parsers';

@Injectable()
export class PromptsService {
  private llm = new ChatOllama({
    model: config.ollama.chatModel, // 使用 Ollama 上已经安装好的模型
    temperature: config.ollama.temperature, // 温度参数，控制生成文本的随机性
    baseUrl: config.ollama.host, // Ollama 的服务器地址
    think: false, // 开启思考模式，模型会在生成回答前先进行思考，适合复杂问题的回答
    numPredict: 512, // 生成回答的最大 token 数量，超过这个数量会截断回答
  });

  // 多消息对话模板，适合需要上下文的对话场景，模型会根据之前的消息内同进行回答
  async translate(text: string, targetLanguage: string) {
    const prompt = ChatPromptTemplate.fromMessages([
      [
        'system',
        '你是一个翻译助手，只输出翻译结果，帮助用户将文本翻译成指定的语言。',
      ],
      ['user', '请将以下文本翻译成 {targetLanguage}：{text}'],
    ]);

    // pipe 方法将 prompt 和 llm 连接起来，形成一个处理链，StringOutputParser 用于解析模型的输出为字符串
    const chain = prompt.pipe(this.llm).pipe(new StringOutputParser());
    const result = await chain.invoke({
      text,
      targetLanguage,
    });
    return {
      originalText: text,
      targetLanguage,
      translatedText: result,
    };
  }

  async summarize(text: string, maxLength?: number) {
    const prompt = ChatPromptTemplate.fromTemplate(
      '你是一个摘要助手，只输出摘要结果，帮助用户将文本摘要成指定长度。请将以下文本摘要成最多 {maxLength} 个字符：{text}',
    );

    const chain = prompt.pipe(this.llm).pipe(new StringOutputParser());
    const result = await chain.invoke({
      text,
      maxLength,
    });
    return {
      originalText: text,
      maxLength,
      summary: result,
    };
  }

  async classify(text: string) {
    // 数组的例子
    const example = [
      { text: '今天的天气很好,我们去公园', label: '积极' },
      { text: '这很失望，我不会买了', label: '消极' },
      { text: '今天的天气一般,我们去商场', label: '中性' },
    ];
    const examplePrompt = PromptTemplate.fromTemplate(
      '输入文本: {text}\n输出: {label}',
    );
    const fewShotPrompt = new FewShotPromptTemplate({
      examples: example,
      examplePrompt: examplePrompt,
      prefix: '请根据输入的文本进行情感分类，输出积极 消极 或 中性。',
      suffix: '输入文本: {text}\n输出:',
      inputVariables: ['text'],
    });
    const chain = fewShotPrompt.pipe(this.llm).pipe(new StringOutputParser());
    const result = await chain.invoke({
      text,
    });
    return {
      originalText: text,
      classification: result,
    };
  }

  async codeReview(code: string, language: string) {
    const prompt = ChatPromptTemplate.fromMessages([
      [
        'system',
        '你是一个资深{language}开发者，帮助用户找到代码中的错误和改建建议。',
      ],
      ['human', '请审查以下 {language} 代码：\n{code}'],
    ]);

    const chain = prompt.pipe(this.llm).pipe(new StringOutputParser());
    const result = await chain.invoke({
      code,
      language,
    });
    return {
      originalCode: code,
      language,
      review: result,
    };
  }
}
