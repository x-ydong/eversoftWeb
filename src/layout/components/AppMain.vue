<template>
  <section class="app-main">
    <transition name="fade-transform" mode="out-in">
      <keep-alive :include="cachedViews">
        <router-view :key="key" />
      </keep-alive>
    </transition>
    <div v-if="$store.state.settings.showFooter" id="el-main-footer">
      <span style="padding-left:10px">版本号: {{ user.version }}</span>
      <span style="padding-left:10px">{{ user.factory }}</span>
      <span v-if="user.gmtExpire" style="padding-left:10px">到期时间: {{ user.gmtExpire|timerCut }}</span>
      <!-- <span> ⋅ </span>
      <a href="http://www.beian.miit.gov.cn" target="_blank">{{ $store.state.settings.caseNumber }}</a>-->
    </div>
  </section>
</template>

<script>
import moment from "moment";
import { mapGetters } from "vuex";

export default {
  name: "AppMain",
  filters: {
    timerCut(val) {
      if (val) {
        return val.substr(0, 10);
      }
    }
  },
  computed: {
    ...mapGetters(["sidebar", "device", "user", "baseApi"]),
    cachedViews() {
      return this.$store.state.tagsView.cachedViews;
    },
    key() {
      return this.$route.path;
    }
  },
  created() {
    //到期时间
    const targetDate = moment(this.user.gmtExpire);
    //当前时间
    const currentDate = moment();
    // 计算天数差
    const daysDifference = targetDate.diff(currentDate, "days");
    if (daysDifference <= 30) {
      this.$notify({
        title: "温馨提示",
        message: `尊敬的客户，您的软件服务将于 ${daysDifference}天后(${moment(this.user.gmtExpire).format('YYYY-MM-DD')})到期。为保障您的业务连续不中断，我们建议您尽快安排续期。如有需要，请随时联系您的专属运维团队。`,
        duration: 0,
        type: "warning",
        position: "bottom-right"
      });
    }
  }
};
</script>

<style lang="scss" scoped>
.app-main {
  /* 50= navbar  50  */
  min-height: calc(100vh - 50px);
  width: 100%;
  position: relative;
  overflow: hidden;
}

.fixed-header + .app-main {
  padding-top: 50px;
}

.hasTagsView {
  .app-main {
    /* 84 = navbar + tags-view = 50 + 34 */
    height: calc(100vh - 84px);
    overflow: auto;
  }

  .fixed-header + .app-main {
    padding-top: 84px;
  }
}
</style>

<style lang="scss">
// fix css style bug in open el-dialog
.el-popup-parent--hidden {
  .fixed-header {
    padding-right: 15px;
  }
}
</style>
