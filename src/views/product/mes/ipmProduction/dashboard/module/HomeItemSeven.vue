<template>
  <div class="Home_One">
    <div style="font-size: 0.22rem; font-weight: bold; color: #1d2129">
      数据
    </div>
    <div class="Home_OneCont">
      <!-- 单条 -->
      <div class="OneCont_item" v-for="(item, index) in List" :key="index">
        <!-- 进度条 -->
        <div class="OneCont_item_top">
          <div
            class="OneCont_item_top_active"
            :style="{ height: item.value + '%' }"
          ></div>
        </div>
        <!-- 加减按钮 -->
        <div class="OneCont_ItemBom"></div>
        <div
          style="
            font-size: 0.22rem;
            color: #4e5969;
            line-height: 1;
            margin-top: 0.12rem;
          "
        >
          {{ item.name }}
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      List: [
        {
          name: "周一",
          value: 32,
        },
        {
          name: "周二",
          value: 15,
        },
        {
          name: "周三",
          value: 25,
        },
        {
          name: "周四",
          value: 35,
        },
        {
          name: "周五",
          value: 45,
        },
        {
          name: "周六",
          value: 55,
        },
        {
          name: "周日",
          value: 100,
        },
      ],
    };
  },
  methods: {},
};
</script>

<style lang="scss" scoped>
.Home_One {
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  padding: 0.2rem;

  .Home_OneCont {
    width: 100%;
    height: 90%;
    display: flex;
    padding: 0 0.7rem;
    box-sizing: border-box;
    justify-content: space-between;

    .OneCont_item {
      display: flex;
      flex-direction: column;
      align-items: center;
      height: 100%;

      .OneCont_item_top {
        position: relative;
        width: 0.2rem;
        // height: 2.07rem;
        flex: 1;
        background: #fff;
        border-radius: 0.09rem 0.09rem 0.09rem 0.09rem;
        margin-bottom: 0.12rem;
        overflow: hidden;

        .OneCont_item_top_active {
          width: 100%;
          position: absolute;
          bottom: 0;
          left: 0;
          border-radius: 0.09rem 0.09rem 0.09rem 0.09rem;
          // border-radius: 50%;
          background: #2d9aff;
          max-height: 100%;
        }
      }

      .OneCont_ItemBom {
        width: 0.2rem;
        height: 0.2rem;
        background: #2d9aff;
        border-radius: 50%;
      }
    }
  }
}
</style>
