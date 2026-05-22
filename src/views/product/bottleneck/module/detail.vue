<template>
  <el-dialog
    class="bottleneck-detail-dialog"
    title="工艺瓶颈分析详情"
    top="10vh"
    :visible.sync="show"
    width="70%"
  >
    <div class="main">
      <div class="main-head">
        <div class="item">
          <div class="label">日期：</div>
          <div class="content">{{ detail.date }}</div>
        </div>
        <div class="item">
          <div class="label">工艺类型：</div>
          <div class="content">{{ detail.processType }}</div>
        </div>
        <div class="item">
          <div class="label">设备数量：</div>
          <div class="content">{{ detail.machNumber }}</div>
        </div>
        <div class="item">
          <div class="label">生产标准总工时：</div>
          <div class="content">{{ detail.productTimeTotal ? (detail.productTimeTotal/60).toFixed(2) : 0 }}h</div>
        </div>
        <div class="item">
          <div class="label">上班总时间：</div>
          <div class="content">{{ detail.workTimeTotal ? (detail.workTimeTotal/60).toFixed(2) : 0 }}h</div>
        </div>
        <div class="item">
          <div class="label">瓶颈值：</div>
          <el-tooltip class="item" :disabled="!detail.value" effect="dark" :content="detail.value" placement="top-start">
            <div class="content">{{ detail.value }}</div>
          </el-tooltip>
        </div>
      </div>
      <div class="main-body">
        <div class="left">
          <div class="item">
            <div class="name">设备</div>
            <div class="time">上班时间</div>
          </div>
          <div v-for="item in detail.machDetails" :key="item.machName" class="item">
            <div class="name">{{ item.machName }}</div>
            <div class="time">{{ item.workTime ? (item.workTime/60).toFixed(2) : 0 }}小时</div>
          </div>
        </div>
        <div class="right">
          <div class="right-title">任务</div>
          <div class="right-table">
            <el-table
              :data="detail.processDetails"
              style="width: 100%"
              max-height="575"
            >
              <el-table-column
                prop="state"
                label="状态"
                width="180"
              />
              <el-table-column
                prop="workCode"
                label="工单号"
                width="180"
              />
              <el-table-column
                prop="prodName"
                label="产品名"
              />
              <el-table-column
                prop="partName"
                label="部件名"
              />
              <el-table-column
                prop="processName"
                label="工艺名称"
              />
              <el-table-column
                prop="number"
                :label=" prepress ? '套数' : '任务数量' "
              />
              <el-table-column
                v-if="prepress"
                prop="banNumber"
                label="版数"
              />
              <el-table-column
                prop="stdTime"
                label="标准工时"
              >
                <template slot-scope="scope">
                  <span>{{ scope.row.stdTime ? (scope.row.stdTime/ 60).toFixed(2) : 0 }}h</span>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
      </div>
    </div>

  </el-dialog>
</template>

<script>
export default {
  props: {
    showBottleneckDetail: {
      required: true,
      type: Boolean
    },
    detail: {
      required: true,
      type: Object
    },
    prepress: {
      type: Boolean,
      required: true
    }
  },
  data() {
    return {
    }
  },
  computed: {
    show: {
      get() {
        return this.showBottleneckDetail
      },
      set(val) {
        this.$emit('update:showBottleneckDetail', val)
      }
    }
  },
  methods: {

  }
}
</script>

<style lang='scss' scoped>
.bottleneck-detail-dialog {
	min-width: 1000px;
    ::v-deep .el-dialog__header {
      background-color: #fafafa;
    }
    ::v-deep .el-dialog__body {
      background-color: #fafafa;
      padding: 0 20px;
    }
    .main {
      background-color: #fafafa;
        .main-head {
            display: flex;
            align-items: center;
            padding: 10px 0  15px;
            overflow-x: scroll;
						.item {
							min-width: 150px;
							width: 23%;
              margin-right: 20px;
							padding: 4px;
							display: flex;
							align-items: center;
							border: 1px solid #ccc;
							border-radius: 4px;
							background-color: #fff;
						}
						.item:last-child{
              position: relative;
							min-width: 170px;
							border: none;
							margin-right: 30px;
							.content {
                width: calc( 100% - 56px );
                white-space: nowrap;
                text-overflow: ellipsis;
                overflow: hidden;
                position: absolute;
                left: 56px;
                top: -22px;
								font-size: 40px;
								font-weight: bold;
								color: black;
							}
						}
        }
        .main-body {
					display: flex;
					height: 660px;
					padding-bottom:25px;
            .left {
              background-color: #fff;
              overflow-y: scroll;
							height: 70%;
							min-width: 300px;
							width: 20%;
							padding: 15px 20px ;
							margin-right: 20px;
							border-radius: 5px;
							box-shadow: 1px 1px 6px #cccc;
							.item {
								width: 100%;
								display: flex;
								align-items: center;
								border-bottom: 1px solid #cccc;
								padding: 10px 0;
								.time,
								.name {
									width: 50%;
									text-align: center;
								}
							}
            }
            .right {
							flex: 1;
              overflow: hidden;
							height: 100%;
							border-radius: 5px;
              background-color: #fff;
							box-shadow: 1px 1px 6px #ccc;
							.right-title {
								padding: 17px 20px;
								border-bottom: 1px solid #ccc;
							}
							.right-table {
								padding: 10px 20px;
							}
            }
        }
    }
}

</style>
