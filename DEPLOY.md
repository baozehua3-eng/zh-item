# 部署指南：上传 Git 并在线部署

本指南帮助你将「游戏赛季活动奖励规划」项目上传到 Git，并部署到免费托管平台，实现在线使用和自动更新。

---

## 一、上传到 Git（以 GitHub 为例）

### 1. 安装 Git（如未安装）

- 下载：https://git-scm.com/download/win
- 安装后打开 PowerShell 或 CMD，执行 `git --version` 检查是否安装成功

### 2. 创建 GitHub 仓库

1. 登录 https://github.com
2. 点击右上角 **+** → **New repository**
3. 填写：
   - **Repository name**：如 `season-reward-planner`
   - **Description**：游戏赛季活动奖励规划
   - 选择 **Public**
   - 不勾选 "Add a README"（本地已有）
4. 点击 **Create repository**

### 3. 本地初始化并推送

在项目目录 `season` 下打开 PowerShell，依次执行：

```powershell
# 进入项目目录
cd c:\Users\HXC369\Desktop\cursor\season

# 初始化 Git 仓库
git init

# 添加所有文件（.gitignore 会排除 node_modules）
git add .

# 首次提交
git commit -m "初始提交：游戏赛季奖励规划"

# 关联远程仓库（将 YOUR_USERNAME 和 YOUR_REPO 替换为你的 GitHub 用户名和仓库名）
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git

# 推送到 main 分支
git branch -M main
git push -u origin main
```

首次推送时，GitHub 会要求输入用户名和密码（或 Personal Access Token）。

---

## 二、部署到免费托管平台

本项目为纯静态网站（HTML/CSS/JS），可直接部署到以下任一平台。

### 方案 A：GitHub Pages

1. 打开仓库 → **Settings** → 左侧 **Pages**
2. **Source** 选择 **Deploy from a branch**
3. **Branch** 选 `main`，**Folder** 选 `/ (root)`
4. 点击 **Save**
5. 等待 1–2 分钟，访问：`https://YOUR_USERNAME.github.io/YOUR_REPO/`

**在线更新**：本地修改后执行 `git add .` → `git commit -m "更新说明"` → `git push`，GitHub Pages 会自动重新部署。

---

### 方案 B：Vercel（推荐）

1. 打开 https://vercel.com 并登录（可用 GitHub 账号）
2. 点击 **Add New** → **Project**
3. 选择 **Import Git Repository**，找到你的仓库并导入
4. **Framework Preset** 选 **Other** 或 **None**
5. **Root Directory** 保持默认
6. 点击 **Deploy**
7. 部署完成后会得到一个 `xxx.vercel.app` 的访问地址

**在线更新**：推送代码到 GitHub 后，Vercel 会自动重新部署。

---

### 方案 C：Netlify

1. 打开 https://www.netlify.com 并登录（可用 GitHub 账号）
2. 点击 **Add new site** → **Import an existing project**
3. 选择 **GitHub**，授权后选择你的仓库
4. **Build settings**：
   - Build command：留空
   - Publish directory：`/` 或 `.`
5. 点击 **Deploy site**
6. 部署完成后会得到一个 `xxx.netlify.app` 的地址

**在线更新**：推送代码到 GitHub 后，Netlify 会自动重新部署。

---

### 方案 D：你之前使用的 Deploys 平台

若你之前用的是 Deploy.app、Deployt 等平台，流程通常类似：

1. 登录该平台
2. 选择 **从 Git 导入** 或 **New Project**
3. 连接 GitHub 并选择本仓库
4. 配置为静态网站，根目录为项目根目录
5. 部署

具体步骤以该平台文档为准。

---

## 三、日常更新流程

每次修改代码后，执行：

```powershell
cd c:\Users\HXC369\Desktop\cursor\season

git add .
git commit -m "更新说明：例如 新增xxx功能"
git push
```

推送后，托管平台会自动拉取最新代码并重新部署，一般 1–3 分钟内生效。

---

## 四、注意事项

1. **道具图片**：`assets/items/` 下的图片会随代码一起部署，他人可正常看到。
2. **localStorage**：用户在本地的配置（道具、签到）保存在浏览器中，不会上传到服务器。
3. **Excel 导入**：在线使用时，用户需在网页中点击「导入 Excel」选择本地文件，数据仅保存在当前浏览器。

---

## 五、常见问题

**Q：推送时提示需要登录？**  
A：GitHub 已不支持密码登录，需使用 [Personal Access Token](https://github.com/settings/tokens) 作为密码。

**Q：部署后页面空白？**  
A：检查路径是否正确，确保 `index.html` 在根目录，且资源路径为相对路径（如 `css/style.css`）。

**Q：如何绑定自定义域名？**  
A：在对应平台的设置中配置自定义域名，并按提示添加 DNS 解析记录。
