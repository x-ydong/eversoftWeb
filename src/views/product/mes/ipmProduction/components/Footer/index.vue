<template>
  <div class="FootIndex">
    <div
      v-for="(item, index) in IconList"
      :class="Active === index ? 'Foot_Item FootActive' : 'Foot_Item'"
      :key="index"
      @click="HandClick(item)"
    >
      <img
        :src="item.url"
        :style="{ width: item.width + 'rem', height: item.height + 'rem' }"
        alt=""
      />
      <div>
        {{ item.name }}
      </div>
    </div>
  </div>
</template>

<script>
export default {
  watch: {
    $route: {
      handler(val) {
        this.IconList.forEach((item, index) => {
          if (item.Path == val.path) {
            this.Active = index;
          }
        });
      },
      deep: true,
      immediate: true
    },
  },
  data() {
    return {
      Active: 0,
      IconList: [
        {
          name: "主页",
          url: require("@/assets/images/ipmProduction/footer/foot_icon1@2x.png"),
          width: 0.25,
          height: 0.25,
          Path: "/mes/ipmProduction",
        },
        {
          name: "任务中心",
          url: require("@/assets/images/ipmProduction/footer/foot_icon2@2x.png"),
          width: 0.23,
          height: 0.26,
          Path: "/mes/ipmProduction/Task",
        },

        {
          name: "数据中心",
          url: require("@/assets/images/ipmProduction/footer/foot_icon3@2x.png"),
          width: 0.25,
          height: 0.25,
          Path: "/mes/ipmProduction/Data",
        },
        {
          name: "保障中心",
          url: require("@/assets/images/ipmProduction/footer/foot_icon4@2x.png"),
          width: 0.23,
          height: 0.26,
          Path: "/mes/ipmProduction/Support",
        },
        {
          name: "监控中心",
          url: require("@/assets/images/ipmProduction/footer/foot_icon5@2x.png"),
          width: 0.25,
          height: 0.25,
          Path: "/mes/ipmProduction/Monitoring",
        },
        {
          name: "操作中心",
          url: require("@/assets/images/ipmProduction/footer/foot_icon6@2x.png"),
          width: 0.2,
          height: 0.26,
          Path: "/mes/ipmProduction/Operation",
        },
        {
          name: "绩效中心",
          url: require("@/assets/images/ipmProduction/footer/foot_icon7@2x.png"),
          width: 0.24,
          height: 0.27,
          Path: "/mes/ipmProduction/Performance",
        },
        {
          name: "管理中心",
          url: require("@/assets/images/ipmProduction/footer/foot_icon8@2x.png"),
          width: 0.25,
          height: 0.25,
        },
      ],
    };
  },
  methods: {
    HandClick(item) {
      localStorage.setItem("SwiperIndex", 0);
      localStorage.setItem("TaskMachine", null);
      if (item.name === "管理中心") {
        window.open('/', "_blank");
        return;
      }
      this.$router.push({
        path: item.Path,
      });
    },
  },
};
</script>

<style lang="scss" scoped>
.FootIndex {
  width: 100%;
  display: flex;
  background: #242c39;
  .Foot_Item {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    font-size: 0.22rem;
    font-weight: bold;
    color: #ffffff;
    border-radius: 0.04rem 0.04rem 0.04rem 0.04rem;
    border: 0.01rem solid #1d2129;
    cursor: pointer;
    padding-top: 0.2rem;
    padding-bottom: 0.16rem;

    div {
      margin-top: 0.1rem;
    }

    &:hover {
      background: #42516a;
    }
  }

  .FootActive {
    background: #42516a;
  }
}
</style>
