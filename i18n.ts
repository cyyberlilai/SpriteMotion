/**
 * 轻量中英切换。
 *
 * 设计取舍：
 * - 以中文原文作为 key，改造时只需要把 `'中文'` 包成 `t('中文')`，不必给每条文案另起 id。
 * - 语言状态放在模块里 + useSyncExternalStore 订阅，任何函数（包括 class 外的工具函数）都能直接调 t()。
 * - 选择持久化到 localStorage，刷新后保持上次的语言。
 */

import { useSyncExternalStore } from 'react';

export type Lang = 'zh' | 'en';

const STORAGE_KEY = 'spritemotion.lang';

const readStoredLang = (): Lang => {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'zh';
  } catch {
    return 'zh';
  }
};

let currentLang: Lang = readStoredLang();
const listeners = new Set<() => void>();

export const getLang = (): Lang => currentLang;

export const setLang = (lang: Lang): void => {
  if (lang === currentLang) return;
  currentLang = lang;
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    /* localStorage 不可用时只影响持久化 */
  }
  listeners.forEach((fn) => fn());
};

export const toggleLang = (): void => {
  setLang(currentLang === 'zh' ? 'en' : 'zh');
};

const subscribe = (fn: () => void): (() => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

/** 让组件订阅语言变化；根组件调一次即可触发整棵树重渲染 */
export const useLang = (): Lang =>
  useSyncExternalStore(subscribe, getLang, getLang);

/** {name} 占位符替换；中文模式返回原文（同样做占位符替换） */
const interpolate = (text: string, vars?: Record<string, string | number>): string => {
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in vars ? String(vars[key]) : match
  );
};

const EN: Record<string, string> = {
  // ---- 顶栏 / 通用 ----
  '静态精灵图转 GIF 动画': 'Turn sprite sheets into GIF animations',
  'API 已配置（{provider}），点击修改': 'API configured ({provider}) — click to edit',
  'API 未配置，点击填写 API Key': 'API not configured — click to add a key',
  'API 已配置': 'API configured',
  'API 未配置': 'API not configured',
  '重试': 'Retry',
  '撤销': 'Undo',
  '关闭提示': 'Dismiss',
  '关闭': 'Close',
  '取消': 'Cancel',
  '保存': 'Save',

  // ---- AI 识别错误文案 ----
  'API Key 无效，暂时无法识别': 'Invalid API key — recognition unavailable',
  '密钥可能填错、已过期或被撤销。重新配置后可直接重试。': 'The key may be wrong, expired, or revoked. Reconfigure it and retry.',
  '接口地址或模型不存在': 'Endpoint or model not found',
  '检查「API 配置」里的地址与模型名，是否和所选服务商匹配。': 'Check the endpoint and model in API settings against your provider.',
  '请求太频繁，或额度已用完': 'Too many requests or quota exhausted',
  '等一分钟再试；持续失败就检查账号额度，或换一个 Key。': 'Wait a minute and retry. If it keeps failing, check your quota or use another key.',
  '连不上接口，请求没有发出去': 'Cannot reach the endpoint — no request was sent',
  '可能是网络中断、代理拦截，或该地址不允许浏览器直连。': 'The network may be down, a proxy may block it, or the endpoint may not allow direct browser access.',
  '服务端没有正常响应': 'The server did not respond properly',
  '可以重试一次；若一直失败，多半是模型名不被这个端点支持。': 'Try once more. If it keeps failing, the model name is likely unsupported by this endpoint.',
  '模型返回的内容解析不了': 'Could not parse the model response',
  '有些端点不支持 JSON 模式，关掉它再试通常就好了。': 'Some endpoints do not support JSON mode — turn it off and retry.',
  '没能从这张图里认出网格': 'Could not detect a grid in this image',
  '换一张主体更完整的图，或在下方「分帧」里直接填行列数。': 'Try a clearer image, or set the row/column counts manually in Slicing.',
  'API 配置还不完整': 'API settings are incomplete',
  '缺少 Key、接口地址或模型名，补全之后才能识别。': 'The key, endpoint, or model name is missing. Fill it in before recognizing.',
  '重新配置': 'Reconfigure',
  '检查配置': 'Check settings',
  '关闭 JSON 模式并重试': 'Turn off JSON mode and retry',
  '手动填行列': 'Set rows/columns manually',
  '收起详情 ▴': 'Hide details ▴',
  '查看详情 ▾': 'View details ▾',

  // ---- 上传 / 识别 ----
  '逐帧': 'Frames',
  '正在重新导出{kind}…': 'Re-exporting {kind}…',
  '按当前参数重新执行': 'Running again with current settings',
  '「{name}」无法解码，文件可能已损坏或不是有效的图片': '"{name}" could not be decoded. The file may be corrupt or not a valid image.',
  '读取图片失败': 'Failed to read the image',
  '支持 {formats}': 'Supports {formats}',
  '重新选择': 'Choose again',
  '正在重新识别…': 'Recognizing again…',
  '按当前配置重新请求一次': 'Sending one more request with current settings',
  '上传图片': 'Upload image',
  '自动识别': 'Auto detect',

  // ---- 导出反馈 ----
  'GIF 已导出': 'GIF exported',
  '{frames} 帧 · {width}×{height} px · {size}': '{frames} frames · {width}×{height} px · {size}',
  'GIF 导出失败': 'GIF export failed',
  '生成 GIF 失败，请检查参数后重试。': 'Could not generate the GIF. Check the settings and retry.',
  '逐帧已打包': 'Frames packaged',
  '{frames} 张 · 每张 {width}×{height} px · {size}': '{frames} images · {width}×{height} px each · {size}',
  '逐帧导出失败': 'Frame export failed',
  '导出帧失败，请检查参数后重试。': 'Could not export frames. Check the settings and retry.',
  '复制文件名：{name}': 'Copy filename: {name}',
  '关闭导出提示': 'Dismiss export notice',
  '生成中 {progress}%': 'Generating {progress}%',
  '已导出': 'Exported',
  '导出 GIF': 'Export GIF',
  '打包中 {progress}%': 'Packaging {progress}%',
  '已打包': 'Packaged',
  '导出每一帧 (ZIP)': 'Export each frame (ZIP)',

  // ---- 重置 ----
  '参数已恢复默认': 'Settings restored to defaults',
  '分帧、裁剪、抠图、对齐与导出设置全部重置，图片保持不变。': 'Slicing, crop, transparency, alignment, and export settings were reset. Your image is unchanged.',
  '已恢复重置前的参数': 'Restored the settings from before the reset',

  // ---- 画布工具条 ----
  '缩放到刚好填满可视区域': 'Scale to fit the viewport',
  '适配': 'Fit',
  '按原始像素显示，1 个像素对应 1 个屏幕像素': 'Show at 1:1 — one image pixel per screen pixel',
  '当前在{mode}模式，点一下即可关闭': 'Currently in {mode} mode — click to exit',
  '点一下画面放大，在放大图里抠除多余背景、或把被误抠掉的部分补回来': 'Click the canvas to zoom in, then erase background or restore over-erased areas',
  '点选修边': 'Refine edges',
  '抠除': 'Erase',
  '恢复': 'Restore',
  '清空所有编辑（含抠除与恢复）': 'Clear all edits (erase and restore)',
  '清空': 'Clear',
  '点一下画面放大，再点要抠掉的地方': 'Click to zoom in, then click the area to erase',
  '点一下画面放大，橙色区域点一下即可补回': 'Click to zoom in, then click an orange area to restore it',

  // ---- 参数面板 ----
  '实时预览': 'Live preview',
  '参数设置': 'Settings',
  '当前参数与默认值不同，点一下全部恢复': 'Settings differ from defaults — click to restore all',
  '当前已是默认参数，也可点此重新载入': 'Already at defaults — click to reload',
  '重置参数': 'Reset settings',
  '分帧': 'Slicing',
  '垂直优先': 'Column first',
  '水平优先': 'Row first',
  '行数': 'Rows',
  '列数': 'Columns',
  '读取顺序': 'Read order',
  '序列长度': 'Frame count',
  '最大 {count}': 'Max {count}',
  '截取前 {count} 帧': 'Use the first {count} frames',
  '实际生成: {count} 帧': 'Actually output: {count} frames',
  '单帧裁剪': 'Per-frame crop',
  '已有裁剪设置': 'Crop settings applied',
  '上边距': 'Top',
  '下边距': 'Bottom',
  '左边距': 'Left',
  '右边距': 'Right',
  '背景透明化': 'Background removal',
  '透明色值': 'Transparent color',
  '颜色容差 (Fuzziness)': 'Color tolerance (Fuzziness)',
  '保护主体内部颜色': 'Protect interior colors',
  '抠掉与点击处同色且相连的整块（快捷键 X）': 'Erase the whole connected area of the same color (shortcut X)',
  '把被误抠掉的那一块补回来（快捷键 R）': 'Restore the area that was erased by mistake (shortcut R)',
  '点一下画面先放大，再点要抠掉的地方。第一次点击只放大，不会改动。': 'Click to zoom in, then click the area to erase. The first click only zooms.',
  '点一下画面先放大，橙色区域就是被误抠掉的部分，点它补回来。': 'Click to zoom in. Orange marks over-erased areas — click to restore them.',
  '自动抠图可能多抠（细结构被啃掉）也可能少抠（封闭白块留着）。开启后放大画面逐处修。': 'Auto removal can over-erase (fine details) or under-erase (enclosed white areas). Turn this on to fix them one by one.',
  '已抠除 {count} 处': '{count} areas erased',
  '已恢复 {count} 处': '{count} areas restored',
  '边缘处理': 'Edge refinement',
  '按局部对比度决定边缘切点，让切口落在真正轮廓上，减少锯齿和白边': 'Uses local contrast to place cuts on real contours, reducing jaggies and white fringes',
  'α 比例判定': 'Alpha ratio test',
  '按局部对比度抠边，抗锯齿图开、像素画可关。': 'Edge cut by local contrast. Keep on for anti-aliased art, off for pixel art.',
  '数值越大，边缘残留的背景色压得越狠；头发丝这类细结构需要更高数值。关闭「α 比例判定」时本项一并停用': 'Higher values remove more background fringe; fine details like hair need more. Disabled when Alpha ratio test is off.',
  '已随「α 比例判定」一起关闭，当前不生效；开启后才按这个强度处理': 'Disabled along with Alpha ratio test. Enable it for this to take effect.',
  '去色溢出': 'De-spill',
  '未启用': 'Disabled',
  '去掉边缘残留的底色，纯色背景都有效；发丝这类细边最明显，浅色主体调低。': 'Removes leftover background color at edges. Works on solid backgrounds; most visible on hair — lower it for light subjects.',
  '智能对齐': 'Auto alignment',
  '需先开启下方「背景透明化」才能识别主体，否则对齐不会生效。': 'Enable Background removal first so the subject can be detected, otherwise alignment has no effect.',
  '系统将自动扫描每一帧的主体内容，并重新构建画布以保持动画稳定。': 'Every frame is scanned and rebuilt around the subject to keep the animation stable.',
  '居中对齐': 'Center',
  '底部对齐 (防抖动)': 'Bottom (anti-jitter)',
  '帧率 (FPS)': 'Frame rate (FPS)',
  '导出缩放比例': 'Export scale',
  '1x (原始大小)': '1x (original)',
  '2x (放大)': '2x (larger)',
  '4x (像素复古)': '4x (pixel art)',
  '0.5x (缩小)': '0.5x (smaller)',
  '若导出尺寸超过1024px，将自动按比例缩小至1024px以内': 'Exports larger than 1024 px are scaled down to 1024 px',
  '限制最大边长 1024px': 'Limit max side to 1024 px',

  // ---- AI 设置弹窗 ----
  'AI 识别设置': 'AI recognition settings',
  'API Key 只保存在你自己浏览器的本地存储里，不会发送到任何第三方服务器，': 'Your API key is stored only in this browser. It is never sent to third-party servers. ',
  '仅在调用「自动识别」时直接发给你所选的服务商。': 'and is sent directly to your chosen provider only when you run Auto detect.',
  '服务商': 'Provider',
  '前往 Google AI Studio 获取': 'Get one from Google AI Studio',
  '前往 OpenAI 平台获取': 'Get one from the OpenAI platform',
  '需自行填写接口地址与模型': 'Enter the endpoint and model yourself',
  '自定义兼容端点': 'Custom compatible endpoint',
  '粘贴你的 API Key': 'Paste your API key',
  '隐藏': 'Hide',
  '显示': 'Show',
  '接口地址 ': 'Endpoint ',
  '模型 ': 'Model ',
  '（必填）': '(required)',
  'JSON 模式': 'JSON mode',
  '发送 response_format 参数，让模型直接返回 JSON。': 'Sends response_format so the model returns JSON directly. ',
  '部分 Coding Plan 端点不支持，关闭即可。': 'Some Coding Plan endpoints reject it — turn it off if needed.',
  '清除已保存的 Key': 'Clear saved key',

  // ---- 画布 ----
  '拖入的是文字或链接，不是图片文件': 'That is text or a link, not an image file',
  '这个格式不受支持，松开后看具体原因': 'This format is unsupported — release to see why',
  '没有检测到文件。请拖入图片文件，或点下方按钮选择文件。': 'No file detected. Drop an image or use the button below to choose one.',
  '这张图片没能导入': 'This image could not be imported',
  '改为选择图片文件': 'Choose an image file',
  '超出总帧数范围': 'Out of the frame range',
  '放大第 {index} 帧去点选抠除': 'Zoom in on frame {index} to pick areas to erase',
  '帧 {index} (点击{action})': 'Frame {index} (click to {action})',
  '剔除': 'Exclude',
  '放大第 {index} 帧': 'Zoom in on frame {index}',
  '松开即可上传': 'Release to upload',
  '支持 ': 'Supports ',
  '常用图片格式均支持': 'Common image formats are supported',
  '拖拽图片到此处上传': 'Drop an image here to upload',
  '或点击此处 / 上方「上传图片」按钮选择文件': 'Or click here / use the Upload image button above',
  '松开即可替换图片': 'Release to replace the image',

  // ---- 放大编辑窗 ----
  '这一帧还没有操作可撤销': 'Nothing to undo on this frame',
  '已撤销上一步 · 该操作已取消': 'Undid the last step — operation cancelled',
  '已恢复此处 · 撤销按 {key}': 'Restored here — undo with {key}',
  '已抠除此处 · 撤销按 {key}': 'Erased here — undo with {key}',
  '帧 {index}': 'Frame {index}',
  '抠除：点一下，与它同色且相连的整块会变透明（快捷键 X）': 'Erase: click to make the connected area of the same color transparent (X)',
  '恢复：点一下，把被误抠掉的那一块补回来（快捷键 R）': 'Restore: click to bring back an over-erased area (R)',
  '撤销上一步操作（Ctrl / ⌘ + Z）': 'Undo the last step (Ctrl / Cmd + Z)',
  '清空所有编辑（含其他帧）': 'Clear all edits (including other frames)',
  '清空全部': 'Clear all',
  '抠除中': 'Erasing',
  '点一下要抠掉的地方，与它同色且相连的整块会一起变透明': 'Click the area to erase — the connected region of the same color turns transparent',
  '橙色': 'Orange',
  '被抠掉但原本是主体的部分，点它补回来': 'marks over-erased parts of the subject — click to restore',
  '本帧 ': 'This frame: ',
  ' 抠除': ' erased',
  ' 恢复': ' restored',
  ' 处': ' edits',
  ' 撤销': ' undo',
  'Esc 关闭': 'Esc to close',

  // ---- 预览播放器 ----
  '预览': 'Preview',
  '点击暂停，停在当前帧': 'Click to pause on this frame',
  '点击从这一帧继续播放': 'Click to resume from this frame',
  '暂停预览': 'Pause preview',
  '播放预览': 'Play preview',
  '暂停': 'Pause',
  '播放': 'Play',
  '帧 ': 'Frame ',
};

/**
 * 取文案。key 用中文原文，zh 模式直接回显（便于对照），en 模式查字典。
 * 字典里没有的条目回显中文，保证改造过程中不会白屏或丢字。
 */
export const t = (key: string, vars?: Record<string, string | number>): string => {
  const text = currentLang === 'en' ? (EN[key] ?? key) : key;
  return interpolate(text, vars);
};
