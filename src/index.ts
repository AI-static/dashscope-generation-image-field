import { basekit, FieldType, field, FieldComponent, FieldCode } from '@lark-opdev/block-basekit-server-api';
 import { ImageGenerationService } from './services/imageGeneration';
const { t } = field;

// 添加飞书和阿里云域名到白名单
const feishuDm = ['feishu.cn', 'feishucdn.com', 'larksuitecdn.com', 'larksuite.com'];
basekit.addDomainList([...feishuDm, 'dashscope.aliyuncs.com']);

// 从服务层获取模型配置
const imageModels = ImageGenerationService.getSupportedModels();
const sizePresets = ImageGenerationService.getSizePresets();

basekit.addField({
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
      component: FieldComponent.SingleSelect,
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
      component: FieldComponent.Input,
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
      component: FieldComponent.Input,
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
      component: FieldComponent.Input,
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
      component: FieldComponent.SingleSelect,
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
      component: FieldComponent.Input,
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
      component: FieldComponent.Radio,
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
      component: FieldComponent.Radio,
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
    type: FieldType.Object,
    extra: {
      icon: {
        light: 'https://lf3-static.bytednsdoc.com/obj/eden-cn/eqgeh7upeubqnulog/image.svg',
      },
      properties: [
        {
          key: 'id',
          isGroupByKey: true,
          type: FieldType.Text,
          label: 'id',
          hidden: true,
        },
        {
          key: 'images',
          type: FieldType.Text,
          label: t('images'),
          primary: true,
        },
        {
          key: 'responseTime',
          type: FieldType.Number,
          label: t('responseTime'),
        },
        {
          key: 'model',
          type: FieldType.Text,
          label: t('model'),
        },
        {
          key: 'taskId',
          type: FieldType.Text,
          label: t('taskId'),
        },
      ],
    },
  },
  // 执行函数
  execute: async (formItemParams: any, context) => {
    const { model, apiKey, prompt, negativePrompt, size, n, promptExtend, watermark } = formItemParams;
    
    try {
      // 处理模型参数
      const modelValue = typeof model === 'object' ? model.value : model || 'wan2.5-t2i-preview';
      const nValue = typeof n === 'number' ? n : parseInt(n) || 1;
      const promptExtendValue = typeof promptExtend === 'object' ? promptExtend.value : promptExtend;
      const watermarkValue = typeof watermark === 'object' ? watermark.value : watermark;
      const sizeValue = typeof size === 'object' ? size.value : size || '1280*1280';
      
      // 创建图片生成服务
      const imageService = new ImageGenerationService(apiKey);
      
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
      } else {
        imageUrlsText = result.images.map((url, index) => 
          `图片${index + 1}: ${url}`
        ).join('\n');
      }

      return {
        code: FieldCode.Success,
        data: {
          id: `${Math.random()}`,
          images: imageUrlsText,
          responseTime: result.responseTime,
          model: result.model,
          taskId: result.taskId,
        }
      }
      
    } catch (e) {
      return {
        code: FieldCode.Success,
        data: {
          id: `error-${Math.random()}`,
          images: `错误: ${String(e)}`,
          responseTime: 0,
          model: 'Unknown',
          taskId: '',
        }
      }
    }
  },
});

export default basekit;