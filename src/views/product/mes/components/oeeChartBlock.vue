<template>
  <div

    class="mach_con"
    style="padding:0"
  >
    <div
      v-loading="loading"
      class="plan_box"
      element-loading-text="拼命加载中"
      element-loading-spinner="el-icon-loading"
      element-loading-background="rgba(0, 0, 0, 0.8)"
    >
      <etlChart ref="etlChart" />
    </div>
    <div
      v-loading="loading"
      class="oee_box flex_column"
      element-loading-text="拼命加载中"
      element-loading-spinner="el-icon-loading"
      element-loading-background="rgba(0, 0, 0, 0.8)"
    >
      <div class="oee_chart flex">
        <div class="oee">
          <betChart ref="weekOeeChart" :chart-title="'(周)'" :chart-data="btData.weekOee" />
        </div>
        <div class="oee">
          <betChart ref="monthOeeChart" :chart-title="'(月)'" :chart-data="btData.monthOee" />

        </div>
        <div class="oee">
          <betChart ref="yearOeeChart" :chart-title="'(年)'" :chart-data="btData.yearOee" />
        </div>
      </div>
      <div v-if="false" class="oee_btn flex" style="display:none;">
        <div class="btn flex_column band_select">
          <svg-icon
            :icon-class="btnClose?'close':'closec'"
            class="svg_btn"
            @click="handleClose"
          />
          关机
        </div>
        <div class="btn flex_column band_select">
          <svg-icon
            :icon-class="btnWait?'wait':'waitc'"
            class="svg_btn"
            @click="handleWait"
          />
          待机
        </div>
        <div class="btn flex_column band_select">
          <svg-icon
            :icon-class="btnRun?'run':'runc'"
            class="svg_btn"
            @click="handleRun"
          />
          运行
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import etlChart from '@/components/Echarts/oee/etl'
import crudPlane from '@/api/production/plan'
import betChart from '@/components/Echarts/oee/bettery'
export default {
  name: 'OeeBlock',
  components: {
    etlChart,
    betChart
  },
  data() {
    return {
      btnClose: false,
      btnWait: false,
      btnRun: false,
      btData: {},
      loading: false
    }
  },
  methods: {

    getChartData(muchId, date) {
      this.loading = true
      crudPlane.queryOee(muchId, date).then(res => {
        if (res.success) {
          // 解析甘特图数据
          const arr = res.data.content.workPlanList
          arr.forEach(ele => {
            // 设置每个任务所属日期--便于筛选
            const darr = ele.start.split(' ')
            this.$set(ele, 'date', darr[0])
            console.log(darr[0], 'darr[0]')
          })
          const gtlist = arr.map((item, index) => {
            let color = '#2b6edd'
            if (item.isCache) color = '#D2B42C'
            if (!item.isCache && item.overTime) color = '#f53b57'
            if (item.produceState === 'HALF' || item.produceState === 'START') color = '#fa7f00'
            if (item.produceState === 'FINISH') color = '#7a7374'
            return {
              name: '任务' + (index + 1),
              value: [
                item.date, // 0.纵轴对应日期
                item.workCode, // 1.工单号
                item.start, // 2.开始时间
                item.end, // 3.结束时间
                item.prodName, // 4.成品名称
                item.partName, // 5.部件名称
                item.number, // 6.总数量
                item.lossTime, // 7.花费时间
                color, // 8.颜色
                item.finishedNumber, // 9.已完成数
                item.machName, // 10.设备名称
                item.title, // 11.部件/工艺
                item.deliveryTime, // 12.交货时间
                item.id, // 任务id
                res.data.content.groupType
              ]
            }
          })
          // 解析电池图数据
          const wol = []; const mol = []; const yol = []
          for (const index in res.data.content.weekOee) {
            wol.push(res.data.content.weekOee[index])
          }
          for (const index in res.data.content.monthOee) {
            mol.push(res.data.content.monthOee[index])
          }
          for (const index in res.data.content.yearOee) {
            yol.push(res.data.content.yearOee[index])
          }
          res.data.content.weekOee = wol
          res.data.content.monthOee = mol
          res.data.content.yearOee = yol
          this.btData = res.data.content
          this.$refs.etlChart.showPage(gtlist, date)
          this.$refs.weekOeeChart.showPage()
          this.$refs.monthOeeChart.showPage()
          this.$refs.yearOeeChart.showPage()
          this.loading = false
        }
      })
    },

    showPage(muchId, date) {
      this.getChartData(muchId, date)
    },

    handleClose() {
      this.btnClose = !this.btnClose
    },

    handleWait() {
      this.btnWait = !this.btnWait
    },

    handleRun() {
      this.btnRun = !this.btnRun
    }
  }
}
</script>

<style lang="scss" scoped>
.mach_con{
  .plan_box{
    font-size: .12rem;
    height: 50%;
    width: 100%;
  }
  .oee_box{
    border-top: 1px solid #ebeef5;
    background-image: linear-gradient(
		#9ebbec,
		#9ebbec),
	linear-gradient(
		#ebeef5,
		#ebeef5);
    font-size: .12rem;
    height: 50%;
    width: 100%;
    justify-content:space-around;
    .oee_chart{
      justify-content: space-between;
      .oee{
        width: 2.8rem;
        height: 2.5rem;
      }
    }
    .oee_btn{
      width: 2.7rem;
      height: .63rem;
      background-color: #9ebbec;
      border-radius: .1rem;
      border: solid 1px #b2caf4;
      justify-content: space-around;
      .btn{
        font-size: .12rem;
        color: #fff;
        font-weight: bold;
        padding-top: 5px;
        justify-content: space-around  !important;
        .svg_btn{
         width: .34rem;
         height: .34rem;
         cursor: pointer;
      }
      }

    }
  }
}
</style>
