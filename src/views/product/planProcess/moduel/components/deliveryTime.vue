<template>
  <!--交期看板 -->
  <div v-show="show" class="delivery-time">
    <div class="task-num">任务条数：{{ taskNum }}/{{ allTotal }}</div>
    <el-tooltip placement="top" :content="total + ''">
      <div class="total">总数量：{{ total }}</div>
    </el-tooltip>
    <el-tooltip
      class="item"
      effect="dark"
      :content="'开始时间:'+startTime"
      placement="top-start"
    >
      <div class="start-time" style="marginRight:10px">{{ startTime }}</div>
    </el-tooltip>
    <el-tooltip
      class="item"
      effect="dark"
      :content="'结束时间:'+endTime"
      placement="top-start"
    >
      <div class="end-time">{{ endTime }}</div>
    </el-tooltip>
    <el-tooltip
      class="item"
      effect="dark"
      :content="free>0?'总耗时：'+lossTime+'小时'+'(停机时间:'+free+')':'总耗时：'+lossTime+'小时'"
      placement="top-start"
    >
      <div class="loss-time">总耗时：{{ lossTime }}小时
        <span v-show="free>0"> (停机时间:{{ free }})</span>
      </div>
    </el-tooltip>

    <div class="swatches">
      完成情况:
      <i style="background-color:#d2d2d2" />未开始/已开始
      <i style="background-color:orange" />部分完成
      <i style="background-color:#a1c594" />全部完成
    </div>
  </div>
</template>

<script>
export default {
  props: {
    showDeliveryTime: {
      type: Boolean,
      required: true
    },
    deliveryData: {
      type: Array,
      required: true
    },
    allTotal: {
      // 总任务数
      type: Number,
      required: true
    }
  },
  data() {
    return {
      taskNum: 0,
      total: 0, // 当前页任务数
      startTime: '',
      endTime: '',
      lossTime: 0,
      free: 0
    }
  },
  computed: {
    show: {
      get() {
        if (
          this.showDeliveryTime &&
          this.deliveryData &&
          this.deliveryData.length > 0
        ) {
          return true
        } else {
          return false
        }
      }
    }
  },
  watch: {
    deliveryData: {
      handler(val) {
        console.log(this.deliveryData, 'deliveryData')
        this.total = 0
        if (val.length > 0) {
          let loss = 0
          let free = 0
          this.startTime = val[0].start
          this.endTime = val[val.length - 1].end
          this.taskNum = val.length
          val.forEach(item => {
            free += item.free
            this.total += item.number
            loss +=
              new Date(item.end).getTime() - new Date(item.start).getTime()
          })
          this.lossTime = Number(loss / 1000 / 60 / 60).toFixed(2)
          this.free = Number(free).toFixed(2)
          console.log(this.free)
        }
      },
      deep: true
    }
  }
}
</script>

<style lang="scss" scoped>
.delivery-time {
  display: flex;
  justify-content: space-evenly;
  align-items: center;
  padding: 15px 5px;
  background-color: #f4f4f5;
  border-radius: 5px;
  color: black;
  .total {
    width: 137px;
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
  }
}
.swatches {
  i {
    display: inline-block;
    width: 18px;
    height: 18px;
    margin: 0 8px;
    vertical-align: -3px;
    border-radius: 3px;
  }
}
</style>
