"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const block_basekit_server_api_1 = require("@lark-opdev/block-basekit-server-api");
const imageGeneration_1 = require("./services/imageGeneration");
const { t } = block_basekit_server_api_1.field;
// 添加飞书和阿里云域名到白名单
const feishuDm = ['feishu.cn', 'feishucdn.com', 'larksuitecdn.com', 'larksuite.com'];
block_basekit_server_api_1.basekit.addDomainList([...feishuDm, 'dashscope.aliyuncs.com']);
// 从服务层获取模型配置
const imageModels = imageGeneration_1.ImageGenerationService.getSupportedModels();
const sizePresets = imageGeneration_1.ImageGenerationService.getSizePresets();
block_basekit_server_api_1.basekit.addField({
    options: {
        disableAutoUpdate: true, // 显示/不显示自动更新开关。注意，无法将其设置为显示但默认关闭的状态
    },
    // 定义捷径的i18n语言资源
    i18n: {
        messages: {
            'zh-CN': {
                'model': '模型选择',
                'apiKey': 'API Key',
                'prompt': '生图提示词',
                'negativePrompt': '反向提示词',
                'size': '图片尺寸',
                'n': '生成数量',
                'promptExtend': '智能改写',
                'watermark': '添加水印',
                'images': '生成的图片',
                'responseTime': '生成时间(ms)',
                'taskId': '任务ID',
                'error': '错误信息',
                'selectModel': '请选择模型',
                'promptPlaceholder': '描述您想要生成的图片内容，如：一只可爱的橘猫在花园里玩耍',
                'negativePromptPlaceholder': '描述不希望出现的内容，如：低质量、模糊、多余的手指等'
            },
            'en-US': {
                'model': 'Model Selection',
                'apiKey': 'API Key',
                'prompt': 'Image Prompt',
                'negativePrompt': 'Negative Prompt',
                'size': 'Image Size',
                'n': 'Number of Images',
                'promptExtend': 'Smart Rewrite',
                'watermark': 'Add Watermark',
                'images': 'Generated Images',
                'responseTime': 'Generation Time(ms)',
                'taskId': 'Task ID',
                'error': 'Error Message',
                'selectModel': 'Please select model',
                'promptPlaceholder': 'Describe the image you want to generate',
                'negativePromptPlaceholder': 'Describe what you do not want to see'
            },
            'ja-JP': {
                'model': 'モデル選択',
                'apiKey': 'APIキー',
                'prompt': '画像プロンプト',
                'negativePrompt': 'ネガティブプロンプト',
                'size': '画像サイズ',
                'n': '生成数',
                'promptExtend': 'スマート書き換え',
                'watermark': '透かしを追加',
                'images': '生成された画像',
                'responseTime': '生成時間(ms)',
                'taskId': 'タスクID',
                'error': 'エラーメッセージ',
                'selectModel': 'モデルを選択してください',
                'promptPlaceholder': '生成したい画像を説明してください',
                'negativePromptPlaceholder': '表示したくない要素を説明してください'
            }
        }
    },
    // 定义捷径的入参
    formItems: [
        {
            key: 'model',
            label: t('model'),
            component: block_basekit_server_api_1.FieldComponent.SingleSelect,
            props: {
                options: imageModels.map(model => ({
                    value: model.value,
                    label: `${model.name} - ${model.description}`
                })),
                defaultValue: { label: '万相2.5 Preview - 推荐', value: 'wan2.5-t2i-preview' }
            },
            validator: {
                required: true,
            }
        },
        {
            key: 'apiKey',
            label: t('apiKey'),
            component: block_basekit_server_api_1.FieldComponent.Input,
            props: {
                placeholder: '请输入您的DashScope API Key'
            },
            validator: {
                required: true,
                maxLength: 500
            }
        },
        {
            key: 'prompt',
            label: t('prompt'),
            component: block_basekit_server_api_1.FieldComponent.Input,
            props: {
                placeholder: t('promptPlaceholder')
            },
            validator: {
                required: true,
                maxLength: 2000
            }
        },
        {
            key: 'negativePrompt',
            label: t('negativePrompt'),
            component: block_basekit_server_api_1.FieldComponent.Input,
            props: {
                placeholder: t('negativePromptPlaceholder')
            },
            validator: {
                required: false,
                maxLength: 500
            }
        },
        {
            key: 'size',
            label: t('size'),
            component: block_basekit_server_api_1.FieldComponent.SingleSelect,
            defaultValue: { label: '1:1 (1280×1280)', value: '1280*1280' },
            props: {
                options: sizePresets
            },
            validator: {
                required: false
            }
        },
        {
            key: 'n',
            label: t('n'),
            component: block_basekit_server_api_1.FieldComponent.Input,
            defaultValue: '1',
            props: {
                type: 'number'
            },
            validator: {
                required: false
            }
        },
        {
            key: 'promptExtend',
            label: t('promptExtend'),
            component: block_basekit_server_api_1.FieldComponent.Radio,
            defaultValue: { label: '关闭', value: false },
            props: {
                options: [
                    { label: '关闭', value: false },
                    { label: '开启', value: true }
                ]
            },
            validator: {
                required: false
            }
        },
        {
            key: 'watermark',
            label: t('watermark'),
            component: block_basekit_server_api_1.FieldComponent.Radio,
            defaultValue: { label: '不添加', value: false },
            props: {
                options: [
                    { label: '不添加', value: false },
                    { label: '添加', value: true }
                ]
            },
            validator: {
                required: false
            }
        }
    ],
    // 定义捷径的返回结果类型
    resultType: {
        type: block_basekit_server_api_1.FieldType.Object,
        extra: {
            icon: {
                light: 'https://lf3-static.bytednsdoc.com/obj/eden-cn/eqgeh7upeubqnulog/image.svg',
            },
            properties: [
                {
                    key: 'id',
                    isGroupByKey: true,
                    type: block_basekit_server_api_1.FieldType.Text,
                    label: 'id',
                    hidden: true,
                },
                {
                    key: 'images',
                    type: block_basekit_server_api_1.FieldType.Text,
                    label: t('images'),
                    primary: true,
                },
                {
                    key: 'responseTime',
                    type: block_basekit_server_api_1.FieldType.Number,
                    label: t('responseTime'),
                },
                {
                    key: 'model',
                    type: block_basekit_server_api_1.FieldType.Text,
                    label: t('model'),
                },
                {
                    key: 'taskId',
                    type: block_basekit_server_api_1.FieldType.Text,
                    label: t('taskId'),
                },
            ],
        },
    },
    // 执行函数
    execute: async (formItemParams, context) => {
        const { model, apiKey, prompt, negativePrompt, size, n, promptExtend, watermark } = formItemParams;
        try {
            // 处理模型参数
            const modelValue = typeof model === 'object' ? model.value : model || 'wan2.5-t2i-preview';
            const nValue = typeof n === 'number' ? n : parseInt(n) || 1;
            const promptExtendValue = typeof promptExtend === 'object' ? promptExtend.value : promptExtend;
            const watermarkValue = typeof watermark === 'object' ? watermark.value : watermark;
            const sizeValue = typeof size === 'object' ? size.value : size || '1280*1280';
            // 创建图片生成服务
            const imageService = new imageGeneration_1.ImageGenerationService(apiKey);
            // 生成图片
            const result = await imageService.generateImage({
                prompt: prompt,
                negative_prompt: negativePrompt,
                model: modelValue,
                size: sizeValue,
                n: nValue,
                prompt_extend: promptExtendValue,
                watermark: watermarkValue
            });
            // 将图片URL格式化为文本输出
            let imageUrlsText = '';
            if (result.images.length === 1) {
                imageUrlsText = result.images[0];
            }
            else {
                imageUrlsText = result.images.map((url, index) => `图片${index + 1}: ${url}`).join('\n');
            }
            return {
                code: block_basekit_server_api_1.FieldCode.Success,
                data: {
                    id: `${Math.random()}`,
                    images: imageUrlsText,
                    responseTime: result.responseTime,
                    model: result.model,
                    taskId: result.taskId,
                }
            };
        }
        catch (e) {
            return {
                code: block_basekit_server_api_1.FieldCode.Success,
                data: {
                    id: `error-${Math.random()}`,
                    images: `错误: ${String(e)}`,
                    responseTime: 0,
                    model: 'Unknown',
                    taskId: '',
                }
            };
        }
    },
});
exports.default = block_basekit_server_api_1.basekit;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaW5kZXguanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi9zcmMvaW5kZXgudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7QUFBQSxtRkFBNEc7QUFDM0csZ0VBQW9FO0FBQ3JFLE1BQU0sRUFBRSxDQUFDLEVBQUUsR0FBRyxnQ0FBSyxDQUFDO0FBRXBCLGlCQUFpQjtBQUNqQixNQUFNLFFBQVEsR0FBRyxDQUFDLFdBQVcsRUFBRSxlQUFlLEVBQUUsa0JBQWtCLEVBQUUsZUFBZSxDQUFDLENBQUM7QUFDckYsa0NBQU8sQ0FBQyxhQUFhLENBQUMsQ0FBQyxHQUFHLFFBQVEsRUFBRSx3QkFBd0IsQ0FBQyxDQUFDLENBQUM7QUFFL0QsYUFBYTtBQUNiLE1BQU0sV0FBVyxHQUFHLHdDQUFzQixDQUFDLGtCQUFrQixFQUFFLENBQUM7QUFDaEUsTUFBTSxXQUFXLEdBQUcsd0NBQXNCLENBQUMsY0FBYyxFQUFFLENBQUM7QUFFNUQsa0NBQU8sQ0FBQyxRQUFRLENBQUM7SUFDZixPQUFPLEVBQUU7UUFDUCxpQkFBaUIsRUFBRSxJQUFJLEVBQUUsb0NBQW9DO0tBQzlEO0lBQ0QsZ0JBQWdCO0lBQ2hCLElBQUksRUFBRTtRQUNKLFFBQVEsRUFBRTtZQUNSLE9BQU8sRUFBRTtnQkFDUCxPQUFPLEVBQUUsTUFBTTtnQkFDZixRQUFRLEVBQUUsU0FBUztnQkFDbkIsUUFBUSxFQUFFLE9BQU87Z0JBQ2pCLGdCQUFnQixFQUFFLE9BQU87Z0JBQ3pCLE1BQU0sRUFBRSxNQUFNO2dCQUNkLEdBQUcsRUFBRSxNQUFNO2dCQUNYLGNBQWMsRUFBRSxNQUFNO2dCQUN0QixXQUFXLEVBQUUsTUFBTTtnQkFDbkIsUUFBUSxFQUFFLE9BQU87Z0JBQ2pCLGNBQWMsRUFBRSxVQUFVO2dCQUMxQixRQUFRLEVBQUUsTUFBTTtnQkFDaEIsT0FBTyxFQUFFLE1BQU07Z0JBQ2YsYUFBYSxFQUFFLE9BQU87Z0JBQ3RCLG1CQUFtQixFQUFFLDhCQUE4QjtnQkFDbkQsMkJBQTJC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