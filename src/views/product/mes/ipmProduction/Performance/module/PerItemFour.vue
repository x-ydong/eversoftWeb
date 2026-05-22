<template>
  <div class="ItemFour">
    <div class="ItemFour_title">
      合计薪资
      <i class="el-icon-arrow-right" style="margin-left: 0.08rem;font-size: 0.18rem;font-weight: 700;"></i>

    </div>
    <div class="ItemFour_Cont">
      <div class="Cont_Top">
        <!-- 左边 -->
        <div class="ContTop_Item">
          <div class="ItemOne">{{activeDate}}计件薪资</div>
          <div class="ItemTwo">总金额</div>
          <div class="ItemThree">
            {{ (SalaryList[0].计件工资).toFixed(2) }}
            <div class="DW">元</div>
          </div>
        </div>
        <!-- 右边 -->
        <div class="ContTop_Item">
          <div class="ItemOne">{{activeDate}}计时薪资</div>
          <div class="ItemTwo">总金额</div>
          <div class="ItemThree">
            {{ (SalaryList[0].计时工资).toFixed(2) }}
            <div class="DW">元</div>
          </div>
        </div>
      </div>
      <div class="ConBom">
        <div class="Cont_Bop">
          <div class="BomItemOne">{{activeDate}}合计薪资</div>
          <div class="BomItemTwo">
            {{( SalaryList[0].合计工资).toFixed(2) }}
            <div class="DW">元</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    SalaryList: {
      type: Array,
      default: () => [],
    },
    activeDate: {
      type: String,
      default: "",
    },

  },
  data() {
    return {
      title: "Hello",
    };
  },
  created() {
    console.log("SalaryList",this.SalaryList)
  },
  methods: {},
};
</script>

<style lang="scss" scoped>
.ItemFour {
  width: 100%;
  height: 100%;
  padding: 0.15rem 0.2rem 0.3rem;
  box-sizing: border-box;

  .ItemFour_title {
    font-size: 0.22rem;
    font-weight: bold;
    color: #1d2129;
    display: flex;
    align-items: center;
    line-height: 1;
    margin-bottom: 0.16rem;
  }

  .ItemFour_Cont {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    height: calc(100% - 0.22rem);

    .Cont_Top {
      display: flex;
      justify-content: space-between;

      .ContTop_Item {
        display: flex;
        flex-direction: column;

        .ItemOne {
          font-size: 0.26rem;
          color: #1d2129;
          line-height: 1;
        }

        .ItemTwo {
          font-size: 0.18rem;
          color: #4e5969;
          line-height: 1;
          margin: 0.13rem 0 0.04rem;
        }

        .ItemThree {
          display: flex;
          align-items: baseline;
          font-size: 0.4rem;
          color: #1d2129;
          line-height: 1;

          .DW {
            font-size: 0.18rem;
            color: #4e5969;
            margin-left: 0.04rem;
          }
        }
      }
    }

    .ConBom {
      width: 100%;
      display: flex;
      justify-content: flex-end;
    }

    .Cont_Bop {
      display: flex;
      flex-direction: column;

      .BomItemOne {
        font-size: 0.3rem;
        color: #1d2129;
      }

      .BomItemTwo {
        display: flex;
        align-items: baseline;
        font-size: 0.56rem;
        font-weight: bold;
        color: #1d2129;

        .DW {
          font-size: 0.22rem;
          color: #4e5969;
          margin-left: 0.04rem;
        }
      }
    }
  }
}
</style>
