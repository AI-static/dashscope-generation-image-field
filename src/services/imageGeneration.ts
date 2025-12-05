import axios, { AxiosRequestConfig } from 'axios';

export interface ImageGenerationResponse {
  task_id: string;
  task_status: 'PENDING' | 'RUNNING' | 'SUCCEEDED' | 'FAILED';
  results?: Array<{
    url: string;
    code?: number;
    message?: string;
  }>;
  message?: string;
}

export interface ImageGenerationParams {
  prompt: string;
  negative_prompt?: string;
  model?: string;
  size?: string;
  n?: number;
  prompt_extend?: boolean;
  watermark?: boolean;
}

export interface TaskResult {
  images: string[];
  model: string;
  responseTime: number;
  taskId: string;
  parameters?: ImageGenerationParams;
}

export class ImageGenerationService {
  private apiKey: string;
  private baseURL: string;
  private region: 'cn-beijing' | 'cn-hangzhou' | 'ap-southeast-1';

  constructor(apiKey: string, region: 'cn-beijing' | 'cn-hangzhou' | 'ap-southeast-1' = 'cn-beijing') {
    this.apiKey = apiKey;
    this.region = region;
    
    // 根据地域设置不同的请求地址
    if (region === 'ap-southeast-1') {
      this.baseURL = 'https://dashscope-intl.aliyuncs.com';
    } else {
      this.baseURL = 'https://dashscope.aliyuncs.com';
    }
  }

  /**
   * 获取支持的图片生成模型列表
   */
  static getSupportedModels(): Array<{ 
    value: string; 
    name: string; 
    description: string;
    maxPixels?: number;
    aspectRatioRange?: string;
    defaultSize?: string;
  }> {
    return [
      {
        value: 'wan2.5-t2i-preview',
        name: '万相2.5 Preview',
        description: '取消单边限制，在总像素面积与宽高比约束内，自由选尺寸',
        maxPixels: 1440 * 1440,
        aspectRatioRange: '1:4 到 4:1',
        defaultSize: '1280*1280'
      },
      {
        value: 'wan2.2-t2i-flash',
        name: '万相2.2 极速版',
        description: '较2.1模型速度提升50%',
        maxPixels: 1440 * 1440,
        defaultSize: '1024*1024'
      },
      {
        value: 'wan2.2-t2i-plus',
        name: '万相2.2 专业版',
        description: '较2.1模型稳定性与成功率全面提升',
        maxPixels: 1440 * 1440,
        defaultSize: '1024*1024'
      },
      {
        value: 'wanx2.1-t2i-turbo',
        name: '万相2.1 极速版',
        description: '快速生成图片',
        maxPixels: 1440 * 1440,
        defaultSize: '1024*1024'
      },
      {
        value: 'wanx2.1-t2i-plus',
        name: '万相2.1 专业版',
        description: '高质量图片生成',
        maxPixels: 1440 * 1440,
        defaultSize: '1024*1024'
      },
      {
        value: 'wanx2.0-t2i-turbo',
        name: '万相2.0 极速版',
        description: '早期极速版本',
        maxPixels: 1440 * 1440,
        defaultSize: '1024*1024'
      }
    ];
  }

  /**
   * 获取预设的图片尺寸选项
   */
  static getSizePresets(): Array<{ value: string; label: string; description: string }> {
    return [
      { value: '1280*1280', label: '1:1 (1280×1280)', description: '正方形' },
      { value: '1024*1024', label: '1:1 (1024×1024)', description: '正方形' },
      { value: '800*1200', label: '2:3 (800×1200)', description: '竖版' },
      { value: '1200*800', label: '3:2 (1200×800)', description: '横版' },
      { value: '960*1280', label: '3:4 (960×1280)', description: '竖版' },
      { value: '1280*960', label: '4:3 (1280×960)', description: '横版' },
      { value: '720*1280', label: '9:16 (720×1280)', description: '手机竖屏' },
      { value: '1280*720', label: '16:9 (1280×720)', description: '横屏' },
      { value: '1344*576', label: '21:9 (1344×576)', description: '超宽屏' },
      { value: '768*2700', label: '特殊比例', description: '2.5版本支持的长条图' }
    ];
  }

  /**
   * 创建图片生成任务
   */
  async createTask(params: ImageGenerationParams): Promise<string> {
    const url = `${this.baseURL}/api/v1/services/aigc/text2image/image-synthesis`;
    
    // 验证prompt长度
    const modelInfo = ImageGenerationService.getSupportedModels().find(m => m.value === params.model);
    const isWan25 = params.model?.includes('wan2.5');
    const maxPromptLength = isWan25 ? 2000 : 800;
    
    if (params.prompt.length > maxPromptLength) {
      throw new Error(`提示词长度不能超过 ${maxPromptLength} 个字符`);
    }

    if (params.negative_prompt && params.negative_prompt.length > 500) {
      throw new Error('反向提示词长度不能超过 500 个字符');
    }

    const requestConfig: AxiosRequestConfig = {
      method: 'POST',
      url: url,
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
        'X-DashScope-Async': 'enable'
      },
      data: {
        model: params.model || 'wan2.5-t2i-preview',
        input: {
          prompt: params.prompt,
          ...(params.negative_prompt && { negative_prompt: params.negative_prompt })
        },
        parameters: {
          size: params.size || '1280*1280',
          n: params.n || 1,
          ...(params.prompt_extend !== undefined && { prompt_extend: params.prompt_extend }),
          ...(params.watermark !== undefined && { watermark: params.watermark })
        }
      }
    };

    try {
      const response = await axios(requestConfig);
      
      if (response.data.output?.task_id) {
        return response.data.output.task_id;
      } else {
        throw new Error('未能获取任务ID');
      }
    } catch (error: any) {
      if (error.response) {
        const errorMsg = error.response.data?.message || error.response.data?.error?.message || '请求失败';
        throw new Error(`创建任务失败 (${error.response.status}): ${errorMsg}`);
      } else {
        throw new Error(`创建任务失败: ${error.message}`);
      }
    }
  }

  /**
   * 查询任务结果
   */
  async getTaskResult(taskId: string): Promise<ImageGenerationResponse> {
    const url = `${this.baseURL}/api/v1/tasks/${taskId}`;
    
    const requestConfig: AxiosRequestConfig = {
      method: 'GET',
      url: url,
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json'
      }
    };

    try {
      const response = await axios(requestConfig);
      
      if (response.data.output) {
        return {
          task_id: response.data.output.task_id,
          task_status: response.data.output.task_status,
          results: response.data.output.results,
          message: response.data.message
        };
      } else {
        throw new Error('无效的响应格式');
      }
    } catch (error: any) {
      if (error.response) {
        const errorMsg = error.response.data?.message || error.response.data?.error?.message || '查询失败';
        throw new Error(`查询任务失败 (${error.response.status}): ${errorMsg}`);
      } else {
        throw new Error(`查询任务失败: ${error.message}`);
      }
    }
  }

  /**
   * 轮询获取任务结果（直到完成或失败）
   */
  async waitForCompletion(
    taskId: string, 
    maxWaitTime: number = 300000, // 最长等待5分钟
    pollInterval: number = 3000   // 每3秒查询一次
  ): Promise<TaskResult> {
    const startTime = Date.now();
    
    while (Date.now() - startTime < maxWaitTime) {
      try {
        const result = await this.getTaskResult(taskId);
        
        if (result.task_status === 'SUCCEEDED') {
          if (result.results && result.results.length > 0) {
            const images = result.results
              .filter(r => r.url)
              .map(r => r.url!);
            
            return {
              images,
              model: '', // 需要从外部传入
              responseTime: Date.now() - startTime,
              taskId,
              parameters: undefined // 需要从外部传入
            };
          } else {
            throw new Error('任务完成但未获取到图片');
          }
        } else if (result.task_status === 'FAILED') {
          throw new Error(`任务失败: ${result.message || '未知错误'}`);
        }
        
        // 继续等待
        await new Promise(resolve => setTimeout(resolve, pollInterval));
      } catch (error: any) {
        // 如果是查询请求失败，继续重试
        if (error.message.includes('查询任务失败')) {
          await new Promise(resolve => setTimeout(resolve, pollInterval));
          continue;
        }
        throw error;
      }
    }
    
    throw new Error('任务超时，请稍后手动查看结果');
  }

  /**
   * 生成图片（完整流程）
   */
  async generateImage(params: ImageGenerationParams): Promise<TaskResult> {
    const startTime = Date.now();
    
    try {
      // 创建任务
      const taskId = await this.createTask(params);
      
      // 等待任务完成
      const result = await this.waitForCompletion(taskId);
      
      // 补充额外信息
      return {
        ...result,
        model: params.model || 'wan2.5-t2i-preview',
        parameters: params
      };
    } catch (error: any) {
      throw new Error(`图片生成失败: ${error.message}`);
    }
  }

  /**
   * 批量生成图片
   */
  async batchGenerateImages(
    paramsList: ImageGenerationParams[],
    maxConcurrent: number = 3
  ): Promise<TaskResult[]> {
    const results: TaskResult[] = [];
    
    // 分批处理
    for (let i = 0; i < paramsList.length; i += maxConcurrent) {
      const batch = paramsList.slice(i, i + maxConcurrent);
      const batchPromises = batch.map(params => 
        this.generateImage(params).catch(error => ({
          images: [],
          model: params.model || 'wan2.5-t2i-preview',
          responseTime: 0,
          taskId: '',
          parameters: params,
          error: error.message
        }))
      );
      
      const batchResults = await Promise.all(batchPromises);
      results.push(...batchResults);
    }
    
    return results;
  }
}