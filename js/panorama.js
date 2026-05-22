/**
 * 全景图查看器类
 * 使用Three.js实现360度全景浏览，HTML热点实现交互
 */
class PanoramaViewer {
  constructor(container) {
    this.container = container;
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.cylinder = null;
    this.textureLoader = null;

    // 热点相关
    this.hotspotElements = [];
    this.hotspotData = [];
    this.hotspotsContainer = null;

    // 交互状态
    this.isUserInteracting = false;
    this.onPointerDownMouseX = 0;
    this.onPointerDownMouseY = 0;
    this.lon = 0;
    this.lat = 0;
    this.onPointerDownLon = 0;
    this.onPointerDownLat = 0;
    this.phi = 0;
    this.theta = 0;

    // 缩放控制
    this.fov = 40;
    this.minFov = 20;
    this.maxFov = 70;

    // 自动旋转
    this.autoRotate = false;
    this.autoRotateSpeed = 0.5;

    // 鼠标移动检测
    this.mouseDownTime = 0;
    this.mouseDownPos = { x: 0, y: 0 };

    this.init();
  }

  init() {
    // 创建热点容器
    this.hotspotsContainer = document.createElement("div");
    this.hotspotsContainer.className = "hotspots-container";
    this.hotspotsContainer.style.cssText =
      "position:absolute;top:0;left:0;width:100%;height:100%;z-index:10;";
    this.container.appendChild(this.hotspotsContainer);

    // 创建场景
    this.scene = new THREE.Scene();

    // 创建相机
    this.camera = new THREE.PerspectiveCamera(
      this.fov,
      window.innerWidth / window.innerHeight,
      0.1,
      1000,
    );

    // 创建渲染器
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
    });
    this.renderer.setPixelRatio(window.devicePixelRatio);
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.container.appendChild(this.renderer.domElement);

    // 创建圆柱体几何体（适合360度环景图，没有天和地）
    // 参数：顶部半径、底部半径、高度、径向分段数
    const geometry = new THREE.CylinderGeometry(500, 500, 1000, 60, 1, true);
    geometry.scale(-1, 1, 1); // 翻转使纹理在内部显示

    // 创建材质占位符
    const material = new THREE.MeshBasicMaterial({
      color: 0x222222,
      side: THREE.BackSide,
    });

    this.cylinder = new THREE.Mesh(geometry, material);
    this.scene.add(this.cylinder);

    // 纹理加载器
    this.textureLoader = new THREE.TextureLoader();

    // 绑定事件
    this.bindEvents();

    // 开始渲染循环
    this.animate();
  }

  bindEvents() {
    // 鼠标事件
    this.container.addEventListener("mousedown", (e) => this.onMouseDown(e));
    this.container.addEventListener("mousemove", (e) => this.onMouseMove(e));
    this.container.addEventListener("mouseup", (e) => this.onMouseUp(e));
    this.container.addEventListener("wheel", (e) => this.onMouseWheel(e));

    // 触摸事件
    this.container.addEventListener("touchstart", (e) => this.onTouchStart(e));
    this.container.addEventListener("touchmove", (e) => this.onTouchMove(e));
    this.container.addEventListener("touchend", (e) => this.onTouchEnd(e));

    // 键盘事件
    document.addEventListener("keydown", (e) => this.onKeyDown(e));

    // 窗口大小变化
    window.addEventListener("resize", () => this.onWindowResize());
  }

  onMouseDown(event) {
    // 忽略热点区域的点击
    if (event.target.classList.contains("hotspot")) return;

    this.isUserInteracting = true;
    this.onPointerDownMouseX = event.clientX;
    this.onPointerDownMouseY = event.clientY;
    this.onPointerDownLon = this.lon;
    this.onPointerDownLat = this.lat;
    this.mouseDownTime = Date.now();
    this.mouseDownPos = { x: event.clientX, y: event.clientY };
    this.autoRotate = false;
    this.container.style.cursor = "grabbing";
  }

  onMouseMove(event) {
    if (this.isUserInteracting) {
      this.lon =
        (this.onPointerDownMouseX - event.clientX) * 0.1 +
        this.onPointerDownLon;
      this.lat =
        (event.clientY - this.onPointerDownMouseY) * 0.1 +
        this.onPointerDownLat;
    }
  }

  onMouseUp(event) {
    this.isUserInteracting = false;
    this.container.style.cursor = "grab";
  }

  onMouseWheel(event) {
    event.preventDefault();
    this.fov += event.deltaY * 0.05;
    this.fov = Math.max(this.minFov, Math.min(this.maxFov, this.fov));
    this.camera.fov = this.fov;
    this.camera.updateProjectionMatrix();
  }

  onTouchStart(event) {
    if (event.target.classList.contains("hotspot")) return;

    if (event.touches.length === 1) {
      this.isUserInteracting = true;
      this.onPointerDownMouseX = event.touches[0].clientX;
      this.onPointerDownMouseY = event.touches[0].clientY;
      this.onPointerDownLon = this.lon;
      this.onPointerDownLat = this.lat;
      this.mouseDownTime = Date.now();
      this.mouseDownPos = {
        x: event.touches[0].clientX,
        y: event.touches[0].clientY,
      };
      this.autoRotate = false;
    }
  }

  onTouchMove(event) {
    event.preventDefault();
    if (this.isUserInteracting && event.touches.length === 1) {
      this.lon =
        (this.onPointerDownMouseX - event.touches[0].clientX) * 0.1 +
        this.onPointerDownLon;
      this.lat =
        (event.touches[0].clientY - this.onPointerDownMouseY) * 0.1 +
        this.onPointerDownLat;
    }
  }

  onTouchEnd(event) {
    this.isUserInteracting = false;
  }

  onKeyDown(event) {
    const step = 5;
    switch (event.key) {
      case "ArrowLeft":
        this.lon -= step;
        break;
      case "ArrowRight":
        this.lon += step;
        break;
      case "ArrowUp":
        this.lat = Math.max(-85, Math.min(85, this.lat + step));
        break;
      case "ArrowDown":
        this.lat = Math.max(-85, Math.min(85, this.lat - step));
        break;
      case "+":
      case "=":
        this.fov = Math.max(this.minFov, this.fov - 5);
        this.camera.fov = this.fov;
        this.camera.updateProjectionMatrix();
        break;
      case "-":
        this.fov = Math.min(this.maxFov, this.fov + 5);
        this.camera.fov = this.fov;
        this.camera.updateProjectionMatrix();
        break;
    }
  }

  onWindowResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  /**
   * 加载全景图片
   */
  loadImage(imageUrl) {
    return new Promise((resolve, reject) => {
      this.textureLoader.load(
        imageUrl,
        (texture) => {
          // 移除旧材质
          if (this.cylinder.material) {
            this.cylinder.material.dispose();
          }

          // 创建新材质
          const material = new THREE.MeshBasicMaterial({
            map: texture,
          });

          this.cylinder.material = material;
          resolve(texture);
        },
        undefined,
        (error) => {
          console.error("加载全景图失败:", error);
          reject(error);
        },
      );
    });
  }

  /**
   * 创建HTML热点
   */
  createHotspots(hotspotsData) {
    // 清除旧热点
    this.clearHotspots();

    this.hotspotData = hotspotsData;

    hotspotsData.forEach((hotspotData, index) => {
      // 创建热点元素
      const hotspot = document.createElement("div");
      hotspot.className = "hotspot";
      hotspot.dataset.index = index;
      hotspot.dataset.targetScene = hotspotData.targetScene;
      hotspot.dataset.label = hotspotData.label;

      // 统一使用前进箭头样式
      const arrowClass = "hotspot-arrow-forward";

      // 创建热点内部结构 - 现代感箭头样式 (固定位置，无动画)
      hotspot.innerHTML = `
                <div class="hotspot-container">
                    <div class="hotspot-main ${arrowClass}">
                        <svg class="hotspot-arrow-icon" viewBox="0 0 24 24">
                            <path d="M4 12l1.41 1.41L11 7.83V20h2V7.83l5.58 5.59L20 12l-8-8-8 8z"/>
                        </svg>
                    </div>
                    <div class="hotspot-label-new">${hotspotData.label}</div>
                </div>
            `;

      // 点击事件
      hotspot.addEventListener("click", (e) => {
        e.stopPropagation();
        const event = new CustomEvent("sceneChange", {
          detail: { targetScene: hotspotData.targetScene },
        });
        document.dispatchEvent(event);
      });

      // 添加到容器
      this.hotspotsContainer.appendChild(hotspot);
      this.hotspotElements.push({
        element: hotspot,
        position: hotspotData.position,
      });
    });
  }

  /**
   * 清除所有热点
   */
  clearHotspots() {
    if (this.hotspotsContainer) {
      this.hotspotsContainer.innerHTML = "";
    }
    this.hotspotElements = [];
    this.hotspotData = [];
  }

  /**
   * 更新热点位置（3D投影到2D）
   */
  updateHotspotPositions() {
    this.hotspotElements.forEach((item) => {
      const { element, position } = item;

      // 将归一化坐标转换为3D世界坐标
      const worldPos = this.normalizeToWorld(
        position.x,
        position.y,
        position.z,
      );

      // 投影到屏幕坐标
      const screenPos = this.worldToScreen(worldPos);

      // 如果在相机后方，隐藏热点
      if (!screenPos.visible) {
        element.style.display = "none";
        return;
      }

      // 显示并设置位置
      element.style.display = "block";
      element.style.left = screenPos.x + "px";
      element.style.top = screenPos.y + "px";
      element.style.opacity = Math.max(0.3, screenPos.opacity);
      element.style.transform = `translate(-50%, -50%) scale(${screenPos.scale})`;
    });
  }

  /**
   * 归一化坐标转世界坐标（圆柱体坐标系）
   */
  normalizeToWorld(x, y, z) {
    // 将 -1 到 1 的坐标转换为圆柱面上的点
    const radius = 400;
    const halfHeight = 180; // 圆柱体高度的一半

    // x 作为水平角度 (从左到右映射到 -PI 到 PI)
    const theta = x * Math.PI;

    // y 作为垂直位置 (从下到上映射到 -halfHeight 到 halfHeight)
    const yPos = y * halfHeight;

    return {
      x: radius * Math.cos(theta),
      y: yPos,
      z: radius * Math.sin(theta),
    };
  }

  /**
   * 世界坐标转屏幕坐标
   */
  worldToScreen(worldPos) {
    const vector = new THREE.Vector3(worldPos.x, worldPos.y, worldPos.z);

    // 检查点是否在相机前方
    // 在 project 之前检查，或者检查 project 后的 z 值
    vector.project(this.camera);

    // 如果 z > 1，说明点在相机裁剪平面外（通常是后面）
    const isVisible = vector.z < 1;

    // 转换为屏幕坐标
    const halfWidth = window.innerWidth / 2;
    const halfHeight = window.innerHeight / 2;

    const x = vector.x * halfWidth + halfWidth;
    const y = -(vector.y * halfHeight) + halfHeight;

    // 计算距离中心的距离，用于调整透明度和大小
    const distFromCenter = Math.sqrt(vector.x * vector.x + vector.y * vector.y);

    return {
      x: x,
      y: y,
      visible: isVisible,
      opacity: Math.max(0.5, 1 - distFromCenter * 0.3),
      scale: Math.max(0.7, 1 - distFromCenter * 0.2),
    };
  }

  /**
   * 动画循环
   */
  animate() {
    requestAnimationFrame(() => this.animate());

    // 自动旋转
    if (this.autoRotate) {
      this.lon += this.autoRotateSpeed;
    }

    // 限制垂直视角范围
    this.lat = Math.max(-10, Math.min(10, this.lat));

    // 计算相机朝向（圆柱体坐标系）
    const theta = THREE.MathUtils.degToRad(this.lon);
    const phi = THREE.MathUtils.degToRad(this.lat);

    // 相机位置在圆柱体中心
    this.camera.position.set(0, 0, 0);

    // 计算看向的目标点
    const lookRadius = 100;
    const target = new THREE.Vector3();
    target.x = lookRadius * Math.cos(theta) * Math.cos(phi);
    target.y = lookRadius * Math.sin(phi);
    target.z = lookRadius * Math.sin(theta) * Math.cos(phi);

    this.camera.lookAt(target);

    // 更新热点位置
    this.updateHotspotPositions();

    // 渲染场景
    this.renderer.render(this.scene, this.camera);
  }

  /**
   * 重置视角
   */
  resetView() {
    this.lon = 0;
    this.lat = 0;
    this.fov = 75;
    this.camera.fov = this.fov;
    this.camera.updateProjectionMatrix();
  }

  /**
   * 启用自动旋转
   */
  enableAutoRotate(speed = 0.5) {
    this.autoRotate = true;
    this.autoRotateSpeed = speed;
  }

  /**
   * 禁用自动旋转
   */
  disableAutoRotate() {
    this.autoRotate = false;
  }

  /**
   * 销毁查看器
   */
  dispose() {
    this.clearHotspots();
    if (this.cylinder.material) {
      this.cylinder.material.dispose();
    }
    this.cylinder.geometry.dispose();
    this.renderer.dispose();
  }
}

// 导出类供其他模块使用
if (typeof module !== "undefined" && module.exports) {
  module.exports = PanoramaViewer;
}
