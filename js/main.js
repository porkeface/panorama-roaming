/**
 * 主控制器
 * 管理全景漫游应用的生命周期和交互
 */
class PanoramaApp {
    constructor() {
        this.viewer = null;
        this.currentScene = null;
        this.scenesData = SCENES_DATA.scenes;
        this.isTransitioning = false;

        // DOM元素
        this.elements = {};

        // 初始化
        this.init();
    }

    async init() {
        // 缓存DOM元素
        this.cacheElements();

        // 初始化全景查看器
        this.viewer = new PanoramaViewer(
            document.getElementById('panorama-container')
        );

        // 绑定UI事件
        this.bindUIEvents();

        // 监听场景切换事件
        document.addEventListener('sceneChange', (e) => {
            this.loadScene(e.detail.targetScene);
        });

        // 创建缩略图导航
        this.createThumbnailNav();

        // 创建场景地图
        this.createSceneMap();

        // 加载起始场景
        await this.loadScene(SCENES_DATA.project.startScene);

        // 隐藏加载界面
        this.hideLoading();
    }

    cacheElements() {
        this.elements = {
            loadingScreen: document.getElementById('loading-screen'),
            sceneName: document.getElementById('scene-name'),
            sceneInfoPanel: document.getElementById('scene-info-panel'),
            infoTitle: document.getElementById('info-title'),
            infoDescription: document.getElementById('info-description'),
            thumbnailList: document.getElementById('thumbnail-list'),
            sceneMap: document.getElementById('scene-map'),
            helpModal: document.getElementById('help-modal'),
            mapModal: document.getElementById('map-modal'),
            progressBar: document.querySelector('.progress-bar')
        };
    }

    bindUIEvents() {
        // 帮助按钮
        document.getElementById('btn-help').addEventListener('click', () => {
            this.showModal('helpModal');
        });

        // 全屏按钮
        document.getElementById('btn-fullscreen').addEventListener('click', () => {
            this.toggleFullscreen();
        });

        // 上一场景
        document.getElementById('btn-prev').addEventListener('click', () => {
            this.navigateToPrevScene();
        });

        // 下一场景
        document.getElementById('btn-next').addEventListener('click', () => {
            this.navigateToNextScene();
        });

        // 场景信息
        document.getElementById('btn-info').addEventListener('click', () => {
            this.toggleInfoPanel();
        });

        // 场景地图
        document.getElementById('btn-map').addEventListener('click', () => {
            this.showModal('mapModal');
        });

        // 关闭信息面板
        document.getElementById('btn-close-info').addEventListener('click', () => {
            this.hideInfoPanel();
        });

        // 关闭帮助模态框
        document.getElementById('btn-close-help').addEventListener('click', () => {
            this.hideModal('helpModal');
        });

        // 关闭地图模态框
        document.getElementById('btn-close-map').addEventListener('click', () => {
            this.hideModal('mapModal');
        });

        // 点击模态框背景关闭
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.classList.remove('show');
                }
            });
        });
    }

    /**
     * 加载场景
     */
    async loadScene(sceneId) {
        if (this.isTransitioning || sceneId === this.currentScene?.id) {
            return;
        }

        this.isTransitioning = true;
        const sceneData = this.scenesData[sceneId];

        if (!sceneData) {
            console.error('场景不存在:', sceneId);
            this.isTransitioning = false;
            return;
        }

        try {
            // 更新进度条
            this.updateProgress(30);

            // 加载全景图片
            await this.viewer.loadImage(sceneData.image);

            this.updateProgress(70);

            // 清除当前热点
            this.viewer.clearHotspots();

            // 创建新热点
            if (sceneData.hotspots && sceneData.hotspots.length > 0) {
                this.viewer.createHotspots(sceneData.hotspots);
            }

            this.updateProgress(100);

            // 更新UI
            this.updateSceneUI(sceneData);

            // 更新当前场景
            this.currentScene = sceneData;

            // 更新缩略图激活状态
            this.updateThumbnailActive(sceneId);

            // 更新地图激活状态
            this.updateMapActive(sceneId);

            // 重置视角
            this.viewer.resetView();

            // 短暂延迟后隐藏过渡效果
            setTimeout(() => {
                this.isTransitioning = false;
            }, 500);

        } catch (error) {
            console.error('加载场景失败:', error);
            this.isTransitioning = false;
            alert('加载场景失败，请检查图片路径是否正确。');
        }
    }

    /**
     * 更新场景UI
     */
    updateSceneUI(sceneData) {
        // 更新场景名称
        this.elements.sceneName.textContent = sceneData.name;

        // 更新信息面板
        this.elements.infoTitle.textContent = sceneData.name;
        this.elements.infoDescription.textContent = sceneData.description;
    }

    /**
     * 创建缩略图导航
     */
    createThumbnailNav() {
        const thumbnailList = this.elements.thumbnailList;
        thumbnailList.innerHTML = '';

        Object.values(this.scenesData).forEach(scene => {
            const thumbnail = document.createElement('div');
            thumbnail.className = 'thumbnail-item';
            thumbnail.dataset.sceneId = scene.id;

            // 创建图片元素
            const img = document.createElement('img');
            img.src = scene.thumbnail || scene.image;
            img.alt = scene.name;
            img.loading = 'lazy';

            // 图片加载失败时使用占位图
            img.onerror = () => {
                img.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjMzMzIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxMiIgZmlsbD0iIzk5OSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPuKcqOW8j+eUqDwvdGV4dD48L3N2Zz4=';
            };

            // 创建标签
            const label = document.createElement('div');
            label.className = 'thumbnail-label';
            label.textContent = scene.name;

            thumbnail.appendChild(img);
            thumbnail.appendChild(label);

            // 点击事件
            thumbnail.addEventListener('click', () => {
                this.loadScene(scene.id);
            });

            thumbnailList.appendChild(thumbnail);
        });
    }

    /**
     * 更新缩略图激活状态
     */
    updateThumbnailActive(sceneId) {
        document.querySelectorAll('.thumbnail-item').forEach(item => {
            item.classList.toggle('active', item.dataset.sceneId === sceneId);
        });

        // 滚动到激活的缩略图
        const activeThumbnail = document.querySelector(`.thumbnail-item[data-scene-id="${sceneId}"]`);
        if (activeThumbnail) {
            activeThumbnail.scrollIntoView({
                behavior: 'smooth',
                block: 'nearest',
                inline: 'center'
            });
        }
    }

    /**
     * 创建场景地图
     */
    createSceneMap() {
        const sceneMap = this.elements.sceneMap;
        sceneMap.innerHTML = '';

        Object.values(this.scenesData).forEach(scene => {
            const node = document.createElement('div');
            node.className = 'map-node';
            node.dataset.sceneId = scene.id;

            // 计算连接数
            const connections = scene.hotspots ? scene.hotspots.length : 0;

            node.innerHTML = `
                <div class="map-node-icon">${scene.icon}</div>
                <div class="map-node-name">${scene.name}</div>
                <div class="map-node-connections">${connections}个连接</div>
            `;

            // 点击事件
            node.addEventListener('click', () => {
                this.loadScene(scene.id);
                this.hideModal('mapModal');
            });

            sceneMap.appendChild(node);
        });
    }

    /**
     * 更新地图激活状态
     */
    updateMapActive(sceneId) {
        document.querySelectorAll('.map-node').forEach(node => {
            node.classList.toggle('active', node.dataset.sceneId === sceneId);
        });
    }

    /**
     * 导航到上一场景
     */
    navigateToPrevScene() {
        if (!this.currentScene) return;

        // 获取当前场景的所有热点目标
        const hotspots = this.currentScene.hotspots || [];
        const backHotspot = hotspots.find(h => h.icon === '⬅️' || h.label.includes('返回'));

        if (backHotspot) {
            this.loadScene(backHotspot.targetScene);
        }
    }

    /**
     * 导航到下一场景
     */
    navigateToNextScene() {
        if (!this.currentScene) return;

        // 获取当前场景的所有热点目标
        const hotspots = this.currentScene.hotspots || [];
        const nextHotspot = hotspots.find(h => h.icon === '➡️' || h.label.includes('前往'));

        if (nextHotspot) {
            this.loadScene(nextHotspot.targetScene);
        }
    }

    /**
     * 切换信息面板显示
     */
    toggleInfoPanel() {
        this.elements.sceneInfoPanel.classList.toggle('show');
    }

    /**
     * 隐藏信息面板
     */
    hideInfoPanel() {
        this.elements.sceneInfoPanel.classList.remove('show');
    }

    /**
     * 显示模态框
     */
    showModal(modalName) {
        this.elements[modalName].classList.add('show');
    }

    /**
     * 隐藏模态框
     */
    hideModal(modalName) {
        this.elements[modalName].classList.remove('show');
    }

    /**
     * 切换全屏
     */
    toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(err => {
                console.log('无法进入全屏模式:', err);
            });
        } else {
            document.exitFullscreen();
        }
    }

    /**
     * 更新进度条
     */
    updateProgress(percent) {
        this.elements.progressBar.style.width = `${percent}%`;
    }

    /**
     * 隐藏加载界面
     */
    hideLoading() {
        setTimeout(() => {
            this.elements.loadingScreen.classList.add('hidden');
            setTimeout(() => {
                this.elements.loadingScreen.style.display = 'none';
            }, 500);
        }, 500);
    }
}

// 当DOM加载完成后初始化应用
document.addEventListener('DOMContentLoaded', () => {
    const app = new PanoramaApp();

    // 暴露到全局作用域用于调试
    window.panoramaApp = app;
});
