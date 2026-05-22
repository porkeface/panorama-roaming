/**
 * 场景数据配置文件
 * 定义所有全景场景的信息、热点和跳转关系
 */

const SCENES_DATA = {
  // 项目配置
  project: {
    title: "精工园360°全景漫游",
    description: "基于Three.js的Web端全景漫游系统，展示精工园空间场景",
    author: "学生姓名",
    course: "空间信息应用",
    startScene: "scene01",
  },

  // 场景列表
  scenes: {
    scene01: {
      id: "scene01",
      name: "校内主干道",
      image: "assets/校内主干道.jpg",
      thumbnail: "assets/校内主干道.jpg",
      description:
        "校园主干道是连接各个区域的主要通道，道路宽阔整洁，两侧绿树成荫。从这里可以前往精工园等教学区域。",
      icon: "🛤️",
      position: { x: 0, y: 0 },
      hotspots: [
        {
          id: "hs01_01",
          position: { x: 1.52, y: -0.2, z: -0.8 },
          targetScene: "scene02",
          label: "前往精工园前庭",
          icon: "➡️",
        },
      ],
    },
    scene02: {
      id: "scene02",
      name: "精工园前庭",
      image: "assets/精工园前庭.jpg",
      thumbnail: "assets/精工园前庭.jpg",
      description:
        "精工园前庭是进入精工园的第一个区域，环境优美，设有休憩座椅和绿化景观。这里是师生课余休息的好去处。",
      icon: "🌿",
      position: { x: 1, y: 0 },
      hotspots: [
        {
          id: "hs02_01",
          position: { x: -0.65, y: -0.2, z: -0.7 },
          targetScene: "scene01",
          label: "前往主干道",
          icon: "⬅️",
        },
        {
          id: "hs02_02",
          position: { x: 0.3, y: -0.2, z: -0.7 },
          targetScene: "scene03",
          label: "前往精工园花园",
          icon: "➡️",
        },
      ],
    },
    scene03: {
      id: "scene03",
      name: "精工园花园",
      image: "assets/精工园花园.jpg",
      thumbnail: "assets/精工园花园.jpg",
      description:
        "精工园花园是园区的核心景观区域，四季花开不断，配有步道和休息亭。花园中心设有小型喷泉，环境宜人。",
      icon: "🌸",
      position: { x: 2, y: 0 },
      hotspots: [
        {
          id: "hs03_01",
          position: { x: -0.4, y: 0, z: -0.6 },
          targetScene: "scene02",
          label: "前往前庭",
          icon: "⬅️",
        },
        {
          id: "hs03_02",
          position: { x: 0.15, y: -0.2, z: -0.7 },
          targetScene: "scene04",
          label: "前往小树林",
          icon: "➡️",
        },
      ],
    },
    scene04: {
      id: "scene04",
      name: "精工园小树林",
      image: "assets/精工园小树林.jpg",
      thumbnail: "assets/精工园小树林.jpg",
      description:
        "精工园小树林是一片宁静的绿地，林木茂密，空气清新。林间设有石板小径，是晨读和散步的理想场所。",
      icon: "🌲",
      position: { x: 3, y: 0 },
      hotspots: [
        {
          id: "hs04_01",
          position: { x: -1.2, y: -0.2, z: -0.7 },
          targetScene: "scene03",
          label: "前往花园",
          icon: "⬅️",
        },
        {
          id: "hs04_02",
          position: { x: 0.25, y: -0.2, z: -0.7 },
          targetScene: "scene05",
          label: "前往后庭",
          icon: "➡️",
        },
      ],
    },
    scene05: {
      id: "scene05",
      name: "精工园后庭",
      image: "assets/精工园后庭.jpg",
      thumbnail: "assets/精工园后庭.jpg",
      description:
        "精工园后庭位于园区深处，相对安静。这里设有实验楼和研发区域，是进行科研活动的重要场所。",
      icon: "🏛️",
      position: { x: 4, y: 0 },
      hotspots: [
        {
          id: "hs05_01",
          position: { x: -0.4, y: -0.3, z: -0.7 },
          targetScene: "scene04",
          label: "前往小树林",
          icon: "⬅️",
        },
      ],
    },
  },

  // 漫游路线定义
  routes: {
    main: {
      name: "精工园漫游路线",
      description:
        "校内主干道 → 精工园前庭 → 精工园花园 → 精工园小树林 → 精工园后庭",
      scenes: ["scene01", "scene02", "scene03", "scene04", "scene05"],
    },
  },
};

// 导出数据供其他模块使用
if (typeof module !== "undefined" && module.exports) {
  module.exports = SCENES_DATA;
}
