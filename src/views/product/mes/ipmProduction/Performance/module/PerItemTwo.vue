<template>
  <div class="PerItemTable">
    <div class="TableTitle">
      工资明细
      <i
        class="el-icon-arrow-right"
        style="margin-left: 0.08rem; font-size: 0.18rem; font-weight: 700"
      ></i>
    </div>
    <div class="TableVal">
      <div class="TableTop">
        <div>工单号</div>
        <div>工序</div>
        <div>完工数量</div>
        <div>工资</div>
      </div>

      <div class="TableBom">
        <div class="TableItm" v-for="(item, index) in FromData" :key="index">
          <div>
            {{ item.workCode }}
          </div>
          <div>
            {{ item.processName }}
          </div>
          <div>
            {{ item.number }}
          </div>
          <div>
            {{ item.money }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    FromData: {
      type: Array,
      default: () => [

      ],
    },
  },
  data() {
    return {};
  },
  onLoad() {},
  methods: {},
};
</script>

<style lang="scss" scoped>
.PerItemTable {
  width: 100%;
  height: 100%;
  padding: 0.2rem 0.2rem 0.13rem;
  box-sizing: border-box;

  .TableTitle {
    font-size: 0.22rem;
    font-weight: bold;
    color: #1d2129;
    display: flex;
    align-items: center;
    line-height: 1;
    margin-bottom: 0.16rem;
  }

  .TableVal {
    width: 100%;
    height: calc(100% - 0.38rem);
    display: flex;
    flex-direction: column;

    .TableTop {
      width: 100%;
      display: flex;
      font-size: 0.22rem;
      font-weight: bold;
      color: #4e5969;
      background: #eff4ff;
      height: 0.63rem;
      line-height: 0.63rem;
      padding: 0 0.1rem;
      box-sizing: border-box;

      > div {
        width: 25%;
        text-align: center;
      }
    }

    .TableBom {
      width: 100%;
      height: calc(100% - 0.63rem);

      // margin-right: 0.1rem;
      box-sizing: border-box;
      overflow-y: scroll;

      .TableItm {
        width: 100%;
        display: flex;
        align-items: center;
        height: 0.44rem;
        font-size: 0.18rem;
        color: #1d2129;
        line-height: 0.44rem;
        text-align: center;
        padding-left: 0.1rem;
        padding-right: 0.1rem;
        box-sizing: border-box;

        > div {
          width: 25%;
          white-space: nowrap;
          /* 防止换行 */
          overflow: hidden;
          /* 隐藏超出部分 */
          text-overflow: ellipsis;
          /* 添加省略号 */
        }
      }

      .TableItm:nth-child(2n) {
        background: #f8f8f8;
      }
    }
  }



}
</style>
