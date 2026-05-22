<template>
  <div class="ItemTwo">
    <div class="ItemTwo_Title">配件损耗预警</div>
    <div class="ItemTwoCont">
      <div class="ContItem">
        <div class="charts-box">
          <el-progress
            type="circle"
            :stroke-width="15"
            :percentage="40"
            :show-text="false"
          />
          <div class="box_item">
            <p>更换预警</p>
            <p style="font-size: 0.2rem; color: #151414">+84天</p>
          </div>
        </div>

        <div class="ContItemName">辊轴</div>
      </div>
      <div class="ContItem">
        <div class="charts-box">
          <el-progress
            type="circle"
            :stroke-width="15"
            :percentage="10"
            :show-text="false"
          />
          <div class="box_item">
            <p>更换预警</p>
            <p style="font-size: 0.2rem; color: #ff0000">+14天</p>
          </div>
        </div>

        <div class="ContItemName">螺丝</div>
      </div>
      <div class="ContItem">
        <div class="charts-box">
          <el-progress
            type="circle"
            :stroke-width="15"
            :percentage="20"
            :show-text="false"
          />
          <div class="box_item">
            <p>更换预警</p>
            <p style="font-size: 0.2rem; color: #151414">+65天</p>
          </div>
        </div>

        <div class="ContItemName">齿轮</div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      chartData1: {},
      opts1: {
        color: ['#477FFF'],
        padding: undefined,
        title: {
          name: '更换预警',
          fontSize: 14,
          color: '#86909C'
        },
        subtitle: {
          name: '+84天',
          fontSize: 18,
          color: '#4E5969'
        },
        extra: {
          arcbar: {
            type: 'circle',
            width: 12,
            backgroundColor: '#E9E9E9',
            startAngle: 1.5,
            endAngle: 0.25,
            gap: 2
          }
        }
      },

      chartData2: {},
      opts2: {
        color: ['#477FFF'],
        padding: undefined,
        title: {
          name: '更换预警',
          fontSize: 14,
          color: '#86909C'
        },
        subtitle: {
          name: '+14天',
          fontSize: 18,
          color: '#CA0000'
        },
        extra: {
          arcbar: {
            type: 'circle',
            width: 12,
            backgroundColor: '#E9E9E9',
            startAngle: 1.5,
            endAngle: 0.25,
            gap: 2
          }
        }
      },
      chartData3: {},
      opts3: {
        color: ['#477FFF'],
        padding: undefined,
        title: {
          name: '更换预警',
          fontSize: 14,
          color: '#86909C'
        },
        subtitle: {
          name: '+65天',
          fontSize: 18,
          color: '#4E5969'
        },
        extra: {
          arcbar: {
            type: 'circle',
            width: 12,
            backgroundColor: '#E9E9E9',
            startAngle: 1.5,
            endAngle: 0.25,
            gap: 2
          }
        }
      }
    }
  },
  created() {
    this.getServerData()
  },
  methods: {
    getServerData() {
      // 模拟从服务器获取数据时的延时
      setTimeout(() => {
        // 模拟服务器返回数据，如果数据格式和标准格式不同，需自行按下面的格式拼接
        const res = {
          series: [
            {
              name: '更换预警',
              color: '#477FFF',
              data: 0.3
            }
          ]
        }
        const res2 = {
          series: [
            {
              name: '更换预警',
              color: '#477FFF',
              data: 0.2
            }
          ]
        }
        const res3 = {
          series: [
            {
              name: '更换预警',
              color: '#477FFF',
              data: 0.25
            }
          ]
        }
        this.chartData1 = JSON.parse(JSON.stringify(res))
        this.chartData2 = JSON.parse(JSON.stringify(res2))
        this.chartData3 = JSON.parse(JSON.stringify(res3))
      }, 500)
    }
  }
}
</script>

<style lang="scss" scoped>
::v-deep {
  .el-progress-circle {
    width: 1rem !important;
    height: 1rem !important;
  }
}
.ItemTwo {
  width: 100%;
  height: 100%;
  padding: 0.2rem;
  box-sizing: border-box;

  .ItemTwo_Title {
    font-size: 0.22rem;
    font-weight: bold;
    color: #000000;
    line-height: 1;
    margin-bottom: 2%;
  }

  .ItemTwoCont {
    width: 100%;
    display: flex;
    height: calc(100% - 0.4rem);
    justify-content: space-between;

    .ContItem {
      width: 1.2rem;
      height: 100%;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      align-items: center;

      .charts-box {
        width: 100%;
        height: calc(100% - 0.01rem);
        text-align: center;
        position: relative;
        .box_item {
          width: 0.7rem;
          height: 0.6rem;
          text-align: left;
          position: absolute;
          left: 0.3rem;
          top: 0.38rem;
          p {
            font-size: 0.16rem;
            color: #86909c;
          }
          span {
            font-size: 0.2rem;
            color: #333;
          }
        }
      }

      .ContItemName {
        font-size: 0.20rem;
        color: #000000;
      }
    }
  }
}
</style>
