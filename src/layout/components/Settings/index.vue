<template>
  <div class="drawer-container">
    <div>
      <h3 class="drawer-title">系统布局设置</h3>

      <div class="drawer-item">
        <span>主题颜色</span>
        <theme-picker
          style="float: right; height: 26px; margin: -3px 8px 0 0"
          @change="themeChange"
        />
      </div>

      <div class="drawer-item">
        <span>显示标签</span>
        <el-switch v-model="tagsView" class="drawer-switch" />
      </div>

      <div class="drawer-item">
        <span>固定头部</span>
        <el-switch v-model="fixedHeader" class="drawer-switch" />
      </div>

      <div class="drawer-item">
        <span>显示LOGO</span>
        <el-switch v-model="sidebarLogo" class="drawer-switch" />
      </div>

      <div class="drawer-item">
        <span>菜单UniqueOpened</span>
        <el-switch v-model="uniqueOpened" class="drawer-switch" />
      </div>
      <!-- <div class="drawer-item">
        <div>
          <div style="margin-bottom: 8px">
            <span>重置当前用户布局</span>
          </div>
          <div style="color: #999; font-size: 12px; line-height: 1.4">
            恢复到系统默认的列配置和显示设置，放弃当前的所有自定义布局修改
          </div>
        </div>
        <el-button style="float: right" @click="RestoreEliminate"
          >重置布局</el-button
        >
      </div> -->
      <div class="drawer-item">
        <div>
          <div style="margin-bottom: 8px">
            <span>保存当前用户布局</span>
          </div>
          <div style="color: #999; font-size: 12px; line-height: 1.4">
            保存当前页面上的所有布局修改（列宽、显示/隐藏、排序等）到服务器，下次登录时生效
          </div>
        </div>
        <el-button style="float: right" @click="Updateliminate"
          >保存布局</el-button
        >
      </div>
      <div class="drawer-item">
        <div>
          <div style="margin-bottom: 8px">
            <span>强制刷新布局</span>
          </div>
          <div style="color: #999; font-size: 12px; line-height: 1.4">
            跳过缓存，从数据库重新获取布局配置并刷新。如果数据库中没有您的布局数据，将自动从默认布局生成
          </div>
        </div>
        <el-button style="float: right" @click="ForceRefreshLayout"
          >强制刷新</el-button
        >
      </div>
      <!-- <div class="drawer-item">
        <span>重置所有用户布局</span>
        <el-button style="float: right" @click="ResetAllUsers"
          >重置布局</el-button
        >
      </div> -->
    </div>
  </div>
</template>

<script>
import ThemePicker from "@/components/ThemePicker";
import request from '@/utils/request'
import bus from "@/utils/bus";
export default {
  components: { ThemePicker },
  data() {
    return {};
  },
  computed: {
    fixedHeader: {
      get() {
        return this.$store.state.settings.fixedHeader;
      },
      set(val) {
        this.$store.dispatch("settings/changeSetting", {
          key: "fixedHeader",
          value: val,
        });
      },
    },
    tagsView: {
      get() {
        return this.$store.state.settings.tagsView;
      },
      set(val) {
        this.$store.dispatch("settings/changeSetting", {
          key: "tagsView",
          value: val,
        });
      },
    },
    sidebarLogo: {
      get() {
        return this.$store.state.settings.sidebarLogo;
      },
      set(val) {
        this.$store.dispatch("settings/changeSetting", {
          key: "sidebarLogo",
          value: val,
        });
      },
    },
    uniqueOpened: {
      get() {
        return this.$store.state.settings.uniqueOpened;
      },
      set(val) {
        this.$store.dispatch("settings/changeSetting", {
          key: "uniqueOpened",
          value: val,
        });
      },
    },
  },
  methods: {
    // 重置当前用户布局
    RestoreEliminate() {
      this.$confirm('确定要重置布局吗？重置后将回到默认布局', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.$store.dispatch("ResetLayoutData")
          .then((res) => {
            this.$message({
              message: "布局恢复成功,2秒后自动刷新",
              type: "success",
            });
            setTimeout(() => {
              location.reload();
            }, 2000);
          })
          .catch((err) => {
            this.$message({
              message: err.message || "布局恢复失败，请重试",
              type: "error",
            });
            console.error('重置布局错误:', err);
          });
      }).catch(() => {
        this.$message({
          message: "已取消重置布局",
          type: "info",
        });
      });
    },
    // 重置所有用户布局
    ResetAllUsers(){
      this.$confirm('确定要重置所有用户的布局吗？此操作将影响所有用户', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.$store.dispatch("ResetAllLayoutData")
          .then((res) => {
            bus.$emit("refresh");
            this.$message({
              message: "所有用户布局已重置,2秒后自动刷新",
              type: "success",
            });
            setTimeout(() => {
              location.reload();
            }, 2000);
          })
          .catch((err) => {
            this.$message({
              message: err.message || "布局重置失败，请重试",
              type: "error",
            });
            console.error('重置所有用户布局错误:', err);
          });
      }).catch(() => {
        this.$message({
          message: "已取消重置操作",
          type: "info",
        });
      });
    },
    // 更新当前用户布局
    Updateliminate() {
      this.$message({
        message: "正在更新布局配置...",
        type: "info",
        duration: 0 // 不自动关闭
      });
      this.$store.dispatch("UpdateLayoutData")
        .then((res) => {
          bus.$emit("refresh");
          this.$message({
            message: "布局配置已保存,2秒后自动刷新",
            type: "success",
            duration: 3,
          });
          setTimeout(() => {
            location.reload();
          }, 2000);
        })
        .catch((err) => {
          this.$message({
            message: err.message || "布局更新失败，请检查网络连接后重试",
            type: "error",
          });
          console.error('更新布局错误:', err);
        });
    },
    // 强制刷新布局
    ForceRefreshLayout() {
      this.$confirm('确定要强制刷新布局吗？将跳过缓存从数据库重新获取布局配置', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        const loadingMsg = this.$message({
          message: "正在强制刷新布局...",
          type: "info",
          duration: 0 // 不自动关闭
        });
        this.$store.dispatch("ForceRefreshLayoutData")
          .then((res) => {
            loadingMsg.close();
            // 删除本地缓存
            try {
              sessionStorage.removeItem('LAYOUT_DATA');
            } catch (e) {
              console.warn('清除本地布局缓存失败', e);
            }
            // 更新 vuex 中的布局数据为 null，通知组件重新从后端/缓存加载
            try {
              this.$store.commit('SET_LAYOUT_DATA', null);
            } catch (e) {}
            bus.$emit("refresh");
            this.$message({
              message: "布局已强制刷新，2秒后自动刷新页面",
              type: "success",
              duration: 3000,
            });
            setTimeout(() => {
              location.reload();
            }, 2000);
          })
          .catch((err) => {
            loadingMsg.close();
            this.$message({
              message: err.message || "强制刷新布局失败，请检查网络连接后重试",
              type: "error",
            });
            console.error('强制刷新布局错误:', err);
          });
      }).catch(() => {
        this.$message({
          message: "已取消强制刷新",
          type: "info",
        });
      });
    },
    themeChange(val) {
      this.$store.dispatch("settings/changeSetting", {
        key: "theme",
        value: val,
      });
    },
  },
};
</script>

<style lang="scss" scoped>
.drawer-container {
  padding: 24px;
  font-size: 14px;
  line-height: 1.5;
  word-wrap: break-word;

  .drawer-title {
    margin-bottom: 12px;
    color: rgba(0, 0, 0, 0.85);
    font-size: 14px;
    line-height: 22px;
  }

  .drawer-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    color: rgba(0, 0, 0, 0.65);
    font-size: 14px;
    padding: 16px 0;
  }
  
  .drawer-item > div:first-child {
    flex: 1;
    margin-right: 12px;
  }

  .drawer-switch {
    float: right;
  }
}
</style>
