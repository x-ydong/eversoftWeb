<template>
  <div class="Home_One">
    <div style="font-size: 0.22rem; font-weight: bold; color: #1d2129">
      操作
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
        <div class="OneCont_ItemBom">
          <el-button
            @click="NumChange(item, '++')"
            class="BomAddSty"
            :disabled="item.value >= 100 ? true : false"
            >+</el-button
          >
          <el-input
            class="BomInputSty"
            v-model="item.value"
            type="number"
            @change="InputChange($event, item)"
          ></el-input>
          <el-button
            @click="NumChange(item, '--')"
            class="BomAddSty"
            :disabled="item.value <= 0 ? true : false"
            >-</el-button
          >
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
          name: "1",
          value: 32,
        },
        {
          name: "1",
          value: 15,
        },
        {
          name: "2",
          value: 25,
        },
        {
          name: "3",
          value: 35,
        },
        {
          name: "4",
          value: 45,
        },
        {
          name: "5",
          value: 55,
        },
        {
          name: "6",
          value: 65,
        },
        {
          name: "7",
          value: 75,
        },
        {
          name: "8",
          value: 85,
        },
        {
          name: "9",
          value: 95,
        },
        {
          name: "10",
          value: 100,
        },
      ],
    };
  },
  methods: {
    /**
     * 按钮加减
     */
    NumChange(item, val) {
      if (val === "++") {
        this.$set(item, "value", item.value + 1);
      } else if (val === "--") {
        this.$set(item, "value", item.value - 1);
      }
    },

    /* 数字框输入 */
    InputChange(e, item) {
      // 只允许0-9之间的数字，"."为小数点，"-"为负数时候使用
      let value = e.replace(/[^0-9.-]/g, "");
      // 如果只允许输入整数，则过滤掉小数点后的部分
      if (value.indexOf(".") !== -1) {
        value = value.split(".")[0];
      }
      // Number(e.replace(/[^\d]/g, '') || '')
      this.$set(item, "value", Number(value));
    },
  },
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
    height: 100%;
    display: flex;
    padding: 0.5rem 0.58rem 0.63rem;
    box-sizing: border-box;
    justify-content: space-between;

    .OneCont_item {
      height: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;

      .OneCont_item_top {
        position: relative;
        width: 0.2rem;
        // height: 1.24rem;
        flex: 1;
        background: #cfcfcf;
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
        display: flex;
        flex-direction: column;
        align-items: center;

        .BomAddSty {
          width: 0.2rem;
          height: 0.2rem;
          background: #9ebbec;
          border-radius: 0.02rem 0.02rem 0.02rem 0.02rem;
          padding: 0.03rem;
          box-sizing: border-box;
          color: #fff;
          font-size: 0.14rem;
          border: 0;
        }

        .BomInputSty {
          // width: 0.3rem;
          // height: 0.23rem;
          font-size: 0;
          margin: 0.12rem 0;
          box-sizing: border-box;
          text-align: center;
        }
      }
    }
  }
  ::v-deep .el-input__inner {
    width: 0.3rem;
    height: 0.23rem;
    border-radius: 0.02rem;
    border: 0.01rem solid #dcdfe6;
    line-height: 1;
    padding: 0 !important;
    background: #cfcfcf;
    color: #1d2129;
    font-weight: bold;
    font-size: 0.18rem;
  }
}
</style>
