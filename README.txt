Silver Hill Duck Malaysia 网站（英文版）
==========================================

文件夹里有什么
- index.html ……… 网站首页（整站就这一页）
- assets/ ……… 图片、影片、字体和程序，必须和 index.html 放在一起，不要改名、不要拆开

本地预览
1. 先把 zip 解压（右键 > 全部解压缩）。
2. 打开解压出来的 silver-hill-duck-website 文件夹。
3. 双击 index.html，就会用浏览器打开（建议 Chrome）。

上线（放到网址上）
方法 A：Hostinger / cPanel 之类的主机
1. 登录主机后台，打开「文件管理器 File Manager」。
2. 进入 public_html 文件夹（如果里面有旧的 index.html，先备份或删除）。
3. 把 index.html 和整个 assets 文件夹上传进去（保持原来的文件夹结构）。
4. 打开你的域名检查一次。

方法 B：GitHub + Vercel（推荐，之后改版会自动更新）
1. 把这个文件夹的内容放进一个 GitHub repo（index.html 要在最外层）。
2. 打开 https://vercel.com/new ，用 GitHub 登录，找到这个 repo 点 Import。
3. Framework Preset 选 Other，其他设置都不用改，点 Deploy。
4. 约 1 分钟后会得到一个 xxx.vercel.app 网址；要绑自己的域名，到 Settings > Domains 添加。

方法 C：最快的免费测试网址（Netlify Drop）
1. 用浏览器打开 https://app.netlify.com/drop
2. 把整个 silver-hill-duck-website 文件夹拖进网页里。
3. 等它上传完，会给你一个测试网址，可以直接发给客户看。

注意
- 字体、图片、影片都在 assets 里面，不依赖 Google Fonts。
- 网站需要开启 JavaScript（一般浏览器默认都是开的）。
- 之后要改字或换图，在 Claude 的设计画布里改好，再请 Claude 重新打包一次。
