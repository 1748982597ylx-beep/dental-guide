# 牙体解剖图谱

[打开图谱](https://1748982597ylx-beep.github.io/dental-guide/atlas/) · [16 牙的第二近颊根管](https://1748982597ylx-beep.github.io/dental-guide/atlas/#16/glass/free?v=1) · [46 牙的咬合面](https://1748982597ylx-beep.github.io/dental-guide/atlas/#46/outer/top) · [47 牙的 C 形根管](https://1748982597ylx-beep.github.io/dental-guide/atlas/#47/cut/top?v=1&axis=1&at=67.4)

供学习恒牙牙体外形和髓腔形态使用。含 14 种右侧恒牙和对应的左侧镜像，共 28 个牙位。遵循《画牙图册 2028》的范围，未纳入第三磨牙和乳牙。

## 观察与画牙

1. 在 FDI 牙位表选择恒牙。手机上点牙名旁的牙位数字展开牙位表。
2. 拖动旋转，滚轮或双指缩放，按住 Shift 拖动或双指平移。双击复位。用下方缩略图切换立体、唇颊面、舌面、近中面、远中面及切端或咬合面。
3. 在“牙体外形”下切换“牙尖”和“嵴与窝沟”，前牙可选择“舌面细节”。“髓腔透视”可调节外层不透明度。“单看髓腔”下可切换标注根管或多个髓角。“剖切”提供两个纵向和一个横向切面。滑动查看不同位置的断面，红色只出现在切面经过髓腔的位置。
4. “画牙练习”显示二倍框架、参考图和留白练习区。可列印 A4，按实际大小打印并核对 20 mm 标尺。
5. “分享”提供当前牙位、变异、旋转角度和显示参数的链接及二维码。

| 右侧牙位 | 可切换的形态 |
| --- | --- |
| 16 | 三根管与有第二近颊根管的四根管 |
| 41、42 | 单管与分开后重新汇合的根管 |
| 45 | 两尖 H 形沟与三尖 Y 形沟 |
| 46 | 三根管与四根管 |
| 47 | 分离双根与颊侧融合的 C 形根管 |

## 依据与边界

新羊羊《画牙图册 2028》第 3–16 页提供绘图框架，第 17–33 页提供描绘和髓腔参考。《口腔解剖生理学》第 8 版第二章第六节、第九节用于核对外形、髓室和根管。“图册对照”列出每种牙的页码，并链接到 [University of Dundee, School of Dentistry 的教学模型](https://sketchfab.com/DundeeDental/collections/dundee-tooth-morphology-574c456663334fe89c78503a975dc946)。

根管形态差异可参阅[根管解剖系统综述](https://pubmed.ncbi.nlm.nih.gov/30833097/)、[下颌切牙 CBCT 研究](https://pubmed.ncbi.nlm.nih.gov/24255962/)和[C 形根管显微 CT 研究](https://pubmed.ncbi.nlm.nih.gov/15564874/)。

### 形态精修版

牙冠、牙颈与根长按图册六项框架数值校准。前牙按各自的切缘、舌隆突、边缘嵴与舌窝塑形。后牙由各牙位的尖顶、边缘嵴、三角嵴、窝及发育沟共同确定咬合面，沟底与副沟直接刻入网格。髓腔按纵剖及横剖参考图拟合，髓角、髓室底与根管入口分别定位。

可以并排比较 [16 牙斜嵴](https://1748982597ylx-beep.github.io/dental-guide/atlas/#16/outer/top?detail=1)与 [17 牙斜嵴横沟](https://1748982597ylx-beep.github.io/dental-guide/atlas/#17/outer/top?detail=1)，或对照 [46 牙五尖](https://1748982597ylx-beep.github.io/dental-guide/atlas/#46/outer/top)和[五个髓角](https://1748982597ylx-beep.github.io/dental-guide/atlas/#46/pulp/top?detail=1)。

页面使用独立构建的教学网格。二维资料不能唯一确定三维形状，局部深度、曲率和根管走向含建模推定。根尖封闭，未细分釉质层，未重建侧支与根尖孔。具体形态存在个体、年龄差异。模型未经独立专业审校，仅作学习参考，不能用于个体测量、诊断或治疗。

## 文件

打开本仓库的 atlas/index.html 即可离线使用主要功能。保留相邻的 vendor 目录，其中含 Lucide 图标、二维码库及其许可文件。查看外部资料需联网。

- app.js 负责交互、标注、分享和打印。renderer.js 完成正交投影、光照和双层网格剖切，在浏览器端绘制。
- guide.js 保存观察要点、书页与外部对照链接。measurements.json 按冠宽、冠长、颈宽、根长、冠厚、颈厚记录二倍框架除以二的值，单位为 mm。
- models/ 记录顶点、面、着色和引线锚点。文件名为右侧 FDI 牙位，变异型文件序号在原编号上加 100。部分变异共用原牙体外层。
