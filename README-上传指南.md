# 韩佳韵 · 求职作品集 · 更新指南

这是一个**纯静态网站**，线上地址：<https://xq1125.github.io/han-jiayun-dream/>

想更新内容，有两条路，**推荐第一条，不用懂代码**：

---

## 方法一：内置管理面板（推荐 ⭐）

### 1. 先获取一个 GitHub Token（只需一次）

1. 打开这个链接（已帮你预填好权限）：<https://github.com/settings/tokens/new?scopes=repo&description=portfolio-admin>
2. 页面拉到底，点 **Generate token**
3. 复制那串 `ghp_` 开头的字符（只显示一次，存好）

> Token 只保存在你自己电脑的浏览器里，网站代码里没有任何痕迹，别人看不到。
> 担心安全？可以随时去 GitHub Settings → Developer tokens 里点 Revoke 作废，再换新的。

### 2. 打开管理面板

访问：**<https://xq1125.github.io/han-jiayun-dream/index.html?admin>**

（就是正常网址后面加 `?admin`，左下角会出现 ⚙ 按钮）

### 3. 能干什么

| 标签页 | 功能 |
|---|---|
| **作品** | 选作品 → 改标题/分类/年份/介绍/标签/链接；**图片直接点上传**（选手机/电脑里的图，自动传到仓库）；新建作品、删除作品、**新增分类**（比如"插画"） |
| **内容** | 改首页文案、跑马灯关键词、关于我、数据条、实践经历、联系方式、页脚 |
| **设置** | 粘贴 token、测试连接、立即保存、退出管理 |

改完点 **💾 保存到 GitHub** → 提示"已提交" → **约 1 分钟后**刷新线上页面就是新内容。

---

## 方法二：直接在 GitHub 网页上改（备用）

1. 打开 <https://github.com/xq1125/han-jiayun-dream>
2. 图片：点 `assets/works` 文件夹 → 右上角 **Add file → Upload files** → 拖图片进去 → Commit
3. 文字：点 `js/data.js` → 右上角 ✏️ → 照着现有格式改字 → Commit
4. 约 1 分钟后线上生效

`js/data.js` 里每个板块都有中文注释：`works`（作品）、`experience`（经历）、`categories`（分类）、`contact`（联系方式）……照着抄一条改就行。

---

## 📁 文件地图

```
index.html          主页面
css/style.css       视觉样式
js/data.js          ★ 内容清单（管理面板改的就是它）
js/main.js          页面引擎（不用动）
js/admin.js         管理面板（不用动）
assets/works/       作品图片
assets/img/         氛围素材
```

## ❓ 常见问题

- **保存报错 401/403**：token 过期或没勾 repo 权限 → 重新生成一个
- **改了没生效**：GitHub Pages 部署要 1-2 分钟，再 Ctrl+F5
- **想加全新板块**（比如"设计思考"）：跟 AI 说一声帮你加，或者在 data.js 里加数组 + index.html 里加容器
- **换电脑**：浏览器登录 GitHub 重新生成 token，在 `?admin` 页面设置里粘贴即可
