道具图片资源目录

按道具类型分子文件夹存放，道具ID的前2位代表类型。
文件夹名格式：数字编号+英文备注，如 10Currency、20Equipment。
取资源时匹配前面的数字编号即可（在 config.js 的 ITEM_TYPE_FOLDERS 中配置）。

- 道具ID 104，类型 10 → 文件夹 10Currency → 10Currency/item_104.png
- 道具ID 201，类型 20 → 文件夹 20Equipment → 20Equipment/item_201.png

命名格式：{类型文件夹}/item_{道具ID}.扩展名
示例：10Currency/item_104.png、20Equipment/item_201.jpg

支持格式：png、jpg、jpeg、gif、webp

将对应道具图片放入对应类型文件夹，网页道具价值表中会自动展示。
无图片的道具不显示图片；有图片但无对应道具配置的会被忽略。
