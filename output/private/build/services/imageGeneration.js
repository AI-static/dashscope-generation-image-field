"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ImageGenerationService = void 0;
const axios_1 = __importDefault(require("axios"));
class ImageGenerationService {
    constructor(apiKey, region = 'cn-beijing') {
        this.apiKey = apiKey;
        this.region = region;
        // 根据地域设置不同的请求地址
        if (region === 'ap-southeast-1') {
            this.baseURL = 'https://dashscope-intl.aliyuncs.com';
        }
        else {
            this.baseURL = 'https://dashscope.aliyuncs.com';
        }
    }
    /**
     * 获取支持的图片生成模型列表
     */
    static getSupportedModels() {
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
    static getSizePresets() {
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
    async createTask(params) {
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
        const requestConfig = {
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
            const response = await (0, axios_1.default)(requestConfig);
            if (response.data.output?.task_id) {
                return response.data.output.task_id;
            }
            else {
                throw new Error('未能获取任务ID');
            }
        }
        catch (error) {
            if (error.response) {
                const errorMsg = error.response.data?.message || error.response.data?.error?.message || '请求失败';
                throw new Error(`创建任务失败 (${error.response.status}): ${errorMsg}`);
            }
            else {
                throw new Error(`创建任务失败: ${error.message}`);
            }
        }
    }
    /**
     * 查询任务结果
     */
    async getTaskResult(taskId) {
        const url = `${this.baseURL}/api/v1/tasks/${taskId}`;
        const requestConfig = {
            method: 'GET',
            url: url,
            headers: {
                'Authorization': `Bearer ${this.apiKey}`,
                'Content-Type': 'application/json'
            }
        };
        try {
            const response = await (0, axios_1.default)(requestConfig);
            if (response.data.output) {
                return {
                    task_id: response.data.output.task_id,
                    task_status: response.data.output.task_status,
                    results: response.data.output.results,
                    message: response.data.message
                };
            }
            else {
                throw new Error('无效的响应格式');
            }
        }
        catch (error) {
            if (error.response) {
                const errorMsg = error.response.data?.message || error.response.data?.error?.message || '查询失败';
                throw new Error(`查询任务失败 (${error.response.status}): ${errorMsg}`);
            }
            else {
                throw new Error(`查询任务失败: ${error.message}`);
            }
        }
    }
    /**
     * 轮询获取任务结果（直到完成或失败）
     */
    async waitForCompletion(taskId, maxWaitTime = 300000, // 最长等待5分钟
    pollInterval = 3000 // 每3秒查询一次
    ) {
        const startTime = Date.now();
        while (Date.now() - startTime < maxWaitTime) {
            try {
                const result = await this.getTaskResult(taskId);
                if (result.task_status === 'SUCCEEDED') {
                    if (result.results && result.results.length > 0) {
                        const images = result.results
                            .filter(r => r.url)
                            .map(r => r.url);
                        return {
                            images,
                            model: '', // 需要从外部传入
                            responseTime: Date.now() - startTime,
                            taskId,
                            parameters: undefined // 需要从外部传入
                        };
                    }
                    else {
                        throw new Error('任务完成但未获取到图片');
                    }
                }
                else if (result.task_status === 'FAILED') {
                    throw new Error(`任务失败: ${result.message || '未知错误'}`);
                }
                // 继续等待
                await new Promise(resolve => setTimeout(resolve, pollInterval));
            }
            catch (error) {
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
    async generateImage(params) {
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
        }
        catch (error) {
            throw new Error(`图片生成失败: ${error.message}`);
        }
    }
    /**
     * 批量生成图片
     */
    async batchGenerateImages(paramsList, maxConcurrent = 3) {
        const results = [];
        // 分批处理
        for (let i = 0; i < paramsList.length; i += maxConcurrent) {
            const batch = paramsList.slice(i, i + maxConcurrent);
            const batchPromises = batch.map(params => this.generateImage(params).catch(error => ({
                images: [],
                model: params.model || 'wan2.5-t2i-preview',
                responseTime: 0,
                taskId: '',
                parameters: params,
                error: error.message
            })));
            const batchResults = await Promise.all(batchPromises);
            results.push(...batchResults);
        }
        return results;
    }
}
exports.ImageGenerationService = ImageGenerationService;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW1hZ2VHZW5lcmF0aW9uLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL3NlcnZpY2VzL2ltYWdlR2VuZXJhdGlvbi50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7Ozs7QUFBQSxrREFBa0Q7QUErQmxELE1BQWEsc0JBQXNCO0lBS2pDLFlBQVksTUFBYyxFQUFFLFNBQTBELFlBQVk7UUFDaEcsSUFBSSxDQUFDLE1BQU0sR0FBRyxNQUFNLENBQUM7UUFDckIsSUFBSSxDQUFDLE1BQU0sR0FBRyxNQUFNLENBQUM7UUFFckIsZ0JBQWdCO1FBQ2hCLElBQUksTUFBTSxLQUFLLGdCQUFnQixFQUFFLENBQUM7WUFDaEMsSUFBSSxDQUFDLE9BQU8sR0FBRyxxQ0FBcUMsQ0FBQztRQUN2RCxDQUFDO2FBQU0sQ0FBQztZQUNOLElBQUksQ0FBQyxPQUFPLEdBQUcsZ0NBQWdDLENBQUM7UUFDbEQsQ0FBQztJQUNILENBQUM7SUFFRDs7T0FFRztJQUNILE1BQU0sQ0FBQyxrQkFBa0I7UUFRdkIsT0FBTztZQUNMO2dCQUNFLEtBQUssRUFBRSxvQkFBb0I7Z0JBQzNCLElBQUksRUFBRSxlQUFlO2dCQUNyQixXQUFXLEVBQUUsNEJBQTRCO2dCQUN6QyxTQUFTLEVBQUUsSUFBSSxHQUFHLElBQUk7Z0JBQ3RCLGdCQUFnQixFQUFFLFdBQVc7Z0JBQzdCLFdBQVcsRUFBRSxXQUFXO2FBQ3pCO1lBQ0Q7Z0JBQ0UsS0FBSyxFQUFFLGtCQUFrQjtnQkFDekIsSUFBSSxFQUFFLFdBQVc7Z0JBQ2pCLFdBQVcsRUFBRSxlQUFlO2dCQUM1QixTQUFTLEVBQUUsSUFBSSxHQUFHLElBQUk7Z0JBQ3RCLFdBQVcsRUFBRSxXQUFXO2FBQ3pCO1lBQ0Q7Z0JBQ0UsS0FBSyxFQUFFLGlCQUFpQjtnQkFDeEIsSUFBSSxFQUFFLFdBQVc7Z0JBQ2pCLFdBQVcsRUFBRSxtQkFBbUI7Z0JBQ2hDLFNBQVMsRUFBRSxJQUFJLEdBQUcsSUFBSTtnQkFDdEIsV0FBVyxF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