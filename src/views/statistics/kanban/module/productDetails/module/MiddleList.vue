<template>
  <div class="Middle">
    <!-- 背景图 -->
    <div class="banner">
      <!-- 左 -->
      <div class="left">
        <!-- 信息内容 -->
        <div class="Info">
          <div class="title">易印公司宣传画册第一版</div>
          <div class="text">浙江易印网络科技公司</div>
          <div class="text">W200819008</div>
          <div class="H3">面纸/印刷</div>
        </div>
        <!-- 说明备注 -->
        <div class="remark">说明:</div>
      </div>
      <div style="display: flex">
        <!-- 中 -->
        <div class="cardCont">
          <div class="cardItem">
            <div class="lable">工单状态:</div>
            <div class="value">生产中</div>
          </div>
          <div class="cardItem">
            <div class="lable">计划数量:</div>
            <div class="value">6000</div>
          </div>
          <div class="cardItem">
            <div class="lable">已报工数:</div>
            <div class="value">5000</div>
          </div>
          <div class="cardItem">
            <div class="lable">未报工数:</div>
            <div class="value">1000</div>
          </div>
          <div class="cardItem">
            <div class="lable">计划耗时:</div>
            <div class="value">3h</div>
          </div>
          <div class="cardItem">
            <div class="lable">计划交期:</div>
            <div class="value">24/12/19 14:00</div>
          </div>
        </div>
        <!-- 右 -->
        <div class="cardCont" style="margin-left: 0.09rem">
          <div class="cardItem">
            <div class="lable">上道工序:</div>
            <div class="value">制版</div>
          </div>
          <div class="cardItem">
            <div class="lable">下道工序:</div>
            <div class="value">印刷</div>
          </div>
          <div class="cardItem">
            <div class="lable">小料尺寸:</div>
            <div class="value">210*285*50</div>
          </div>
          <div class="cardItem">
            <div class="lable">计划开始:</div>
            <div class="value">24/12/19 14:00</div>
          </div>
          <div class="cardItem">
            <div class="lable">计划结束:</div>
            <div class="value">24/12/19 14:00</div>
          </div>
          <div class="cardItem">
            <div class="lable">产品类型:</div>
            <div class="value">面纸</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    TaskList: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {};
  },

  methods: {},
  mounted() {},
};
</script>

<style lang="scss" scoped>
.Middle {
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  padding: 0.1rem;
  .banner {
    width: 100%;
    height: 100%;
    background-image: url("~@/assets/images/KanBan/kanban_icon210.png");
    background-size: 100% 100%;
    background-repeat: no-repeat;
    background-position: center;
    display: flex;
    box-sizing: border-box;
    justify-content: space-between;
    padding: 0.13rem;
    .left {
      height: 100%;
      display: flex;
      flex-direction: column;
      .Info {
        display: flex;
        flex-direction: column;
        width: 1.6rem;
        .title {
          width: 100%;
          font-weight: bold;
          font-size: 0.18rem;
          color: #ffffff;
          overflow: hidden;
          white-space: nowrap;
          text-overflow: ellipsis;
        }
        .text {
          width: 100%;
          font-size: 0.15rem;
          color: rgba(255, 255, 255, 0.8);
          overflow: hidden;
          white-space: nowrap;
          text-overflow: ellipsis;
        }
        .H3 {
          font-weight: bold;
          font-size: 0.23rem;
          color: #ffffff;
        }
      }
      .remark {
        width: 1.6rem;
        flex: 1;
        box-sizing: border-box;
        padding: 0.1rem 0.15rem;
        overflow: auto;
        background: linear-gradient(
          180deg,
          rgba(48, 111, 255, 0) 0%,
          rgba(48, 111, 255, 0.35) 100%
        );
        border-radius: 4px 4px 4px 4px;
        border: 0.01rem solid rgba(48, 111, 255, 0.24);
        font-size: 0.16rem;
        color: #132964;
      }
    }
    .cardCont {
      display: flex;
      flex-direction: column;
      justify-content: space-evenly;
      .cardItem {
        width: 2.28rem;
        line-height: 0.3rem;
        box-sizing: border-box;
        padding-left: 0.1rem;
        background: rgba(31, 198, 255, 0.12);
        display: flex;
        align-items: center;
        clip-path: polygon(
          0.15rem 0,
          100% 0,
          100% 0,
          100% 100%,
          0 100%,
          0 100%,
          0 calc(100% - 0.15rem),
          0 0.15rem
        );
        .lable {
          font-size: 0.14rem;
          color: #ffffff;
        }
        .value {
          margin-left: 0.05rem;
          font-weight: bold;
          font-size: 0.16rem;
          color: #ffffff;
        }
      }
    }
  }
}
</style>
