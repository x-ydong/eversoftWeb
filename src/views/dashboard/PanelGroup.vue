<template>
  <el-row :gutter="40" class="panel-group">
    <el-col :xs="12" :sm="12" :lg="6" class="card-panel-col">
      <div class="card-panel" @click="toggleChart(1)">
        <div class="card-panel-icon-wrapper icon-people">
          <svg-icon icon-class="order" class-name="card-panel-icon" />
        </div>
        <div class="card-panel-description">
          <div class="card-panel-text">
            {{ timeLabel }}工单总数 <span class="slash">/</span> {{ timeLabel }}成品总数
          </div>
          <div class="count-to-block">
            <count-to
              :start-val="0"
              :end-val="Number(allTitle.workCollect[0])"
              :duration="2600"
              class="card-panel-num"
            />
            <span class="slash">/</span>
            <count-to
              :start-val="0"
              :end-val="Number(allTitle.workCollect[1])"
              :duration="2600"
              class="card-panel-num"
            />
          </div>

        </div>
      </div>
    </el-col>
    <el-col :xs="12" :sm="12" :lg="6" class="card-panel-col">
      <div class="card-panel" @click="toggleChart(2)">
        <div class="card-panel-icon-wrapper icon-message">
          <svg-icon icon-class="Document 1" class-name="card-panel-icon" />
        </div>
        <div class="card-panel-description">
          <div class="card-panel-text">
            {{ timeLabel }}完工准时率
          </div>
          <div class="count-to-block">
            <count-to
              :start-val="0"
              :end-val="Number(allTitle.workFinish)"
              :duration="3000"
              class="card-panel-num"
            />
            <span class="percent-sign">%</span>
          </div>

        </div>
      </div>
    </el-col>
    <el-col :xs="12" :sm="12" :lg="6" class="card-panel-col">
      <div class="card-panel" @click="toggleChart(3)">
        <div class="card-panel-icon-wrapper icon-money">
          <svg-icon icon-class="document (1)" class-name="card-panel-icon" />
        </div>
        <div class="card-panel-description">
          <div class="card-panel-text">
            {{ timeLabel }}实际损耗率
            <span class="slash">/</span>
            {{ timeLabel }}计划损耗率
          </div>
          <div class="count-to-block">
            <count-to
              :start-val="0"
              :end-val="Number(allTitle.attrition[0])"
              :duration="3200"
              class="card-panel-num"
            />
            <span class="percent-sign">%</span>
            <span class="slash">/</span>
            <count-to
              :start-val="0"
              :end-val="Number(allTitle.attrition[1])"
              :duration="3200"
              class="card-panel-num"
            />
            <span class="percent-sign">%</span>
          </div>

        </div>
      </div>
    </el-col>
    <el-col :xs="12" :sm="12" :lg="6" class="card-panel-col">
      <div class="card-panel" @click="toggleChart(4)">
        <div class="card-panel-icon-wrapper icon-shopping">
          <svg-icon icon-class="clock" class-name="card-panel-icon" />
        </div>
        <div class="card-panel-description">
          <div class="card-panel-text">
            {{ timeLabel }}计划工时利用率/实际工时利用率/计划达成率
          </div>
          <div class="count-to-block">
            <count-to
              :start-val="0"
              :end-val="Number(allTitle.planFinishArr[0])"
              :duration="3600"
              class="card-panel-num"
            />
            <span class="percent-sign">%</span>
            <span class="slash">/</span>
            <count-to
              :start-val="0"
              :end-val="Number(allTitle.planFinishArr[1])"
              :duration="3600"
              class="card-panel-num"
            />
            <span class="percent-sign">%</span>
            <span class="slash">/</span>
            <count-to
              :start-val="0"
              :end-val="Number(allTitle.planFinishArr[2])"
              :duration="3600"
              class="card-panel-num"
            />
            <span class="percent-sign">%</span>
          </div>
        </div>
      </div>
    </el-col>
  </el-row>
</template>

<script>
import CountTo from 'vue-count-to'
export default {
  components: {
    CountTo
  },
  props: {
    currentTime: {
      type: Number,
      default: null
    },
    allTitle: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      planFinish: ''
    }
  },
  computed: {
    timeLabel() {
      let str = ''
      if (this.currentTime === 0) str = '周'
      if (this.currentTime === 1) str = '月'
      if (this.currentTime === 2) str = '年'
      return str
    }
  },
  /* created() {
    console.log(this.allTitle)
  }, */
  mounted() {
  },
  methods: {
    toggleChart(type) {
      this.$emit('toggleChart', type)
    }
  }
}
</script>

<style lang="scss" scoped>
.panel-group {
  margin-top: 18px;

  .card-panel-col {
    margin-bottom: 32px;
  }

  .card-panel {
    display: flex;
    justify-content: space-between;
    height: 108px;
    cursor: pointer;
    font-size: 12px;
    position: relative;
    overflow: hidden;
    color: #666;
    background: #fff;
    box-shadow: 4px 4px 40px rgba(0, 0, 0, 0.05);
    border-color: rgba(0, 0, 0, 0.05);

    &:hover {
      .card-panel-icon-wrapper {
        color: #fff;
      }

      .icon-people {
        background: #66ef66;
      }

      .icon-message {
        background: #36a3f7;
      }

      .icon-money {
        background: #ef6262;
      }

      .icon-shopping {
        background: red;
      }
    }

    .icon-people {
      color: #40c9c6;
    }

    .icon-message {
      color: #36a3f7;
    }

    .icon-money {
      color: #e37676;
    }

    .icon-shopping {
      color: red;
    }

    .card-panel-icon-wrapper {
      margin: 14px 0 14px 14px;
      padding: 16px;
      transition: all 0.38s ease-out;
      border-radius: 6px;
    }

    .card-panel-icon {
      float: left;
      font-size: 48px;
    }

    .card-panel-description {
      font-weight: bold;
      margin: 26px;
      margin-left: 0px;

      .card-panel-text {
        line-height: 18px;
        color: rgba(0, 0, 0, 0.45);
        font-size: 16px;
        margin-bottom: 12px;
      }
      .slash,
      .percent-sign {
        font-size: 20px;
        font-weight: bold;
        vertical-align: 0;
      }
      .percent-sign {
        font-size: 14px;
      }
      .count-to-block {
        display: flex;
        justify-content: flex-end;
        align-items: center;
        .card-panel-num {
          font-size: 20px;
        }
      }
    }
  }
}

@media (max-width: 550px) {
  .card-panel-description {
    display: none;
  }

  .card-panel-icon-wrapper {
    float: none !important;
    width: 100%;
    height: 100%;
    margin: 0 !important;

    .svg-icon {
      display: block;
      margin: 14px auto !important;
      float: none !important;
    }
  }
}
</style>
