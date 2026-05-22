<template>
  <el-dialog
    class="sop_edition"
    append-to-body
    :close-on-click-modal="false"
    :before-close="beforeClose"
    :visible="dialogVisible"
    width="960px"
    :title="currentParams.workCode + ' - ' + currentParams.prodName"
  >
    <div class="sop_con">
      <!-- 印前 -->
      <div v-if="module=='plate'" class="prepress_box process_box">
        <div class="left_option">
          <label> 印前</label>
        </div>
        <div id="proc_table" class="process_table">
          <el-table
            id="none_bg_bor_sel"
            size="mini"
            stripe
            :data="currentPart.pricingPrepressDtoList"
            style="width: 100%"
            height="120px"
            max-height="120px"
          >
            <el-table-column
              label="工艺名称"
              prop="processName"
              width="150"
              align="center"
            >
              <template slot-scope="scope">
                <span style="font-size:20px;">{{ scope.row.processName }}</span>
              </template>
            </el-table-column>
            <el-table-column
              label="工艺要求"
              align="center"
            >
              <template slot-scope="scope">
                <el-input
                  v-model="scope.row.sop"
                  :readonly="myReadonly"
                  style="font-size: 18px;"
                  type="textarea"
                  size="mini"
                />
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
      <!-- 切纸 -->
      <div v-if="module=='plancut'" class="prepress_box process_box">
        <div class="left_option">
          <label> {{ wATERMARKOrcut }}</label>
        </div>
        <div id="proc_table" class="process_table">
          <el-table
            id="none_bg_bor_sel"
            size="mini"
            stripe
            :data="cutDtos"
            style="width: 100%"
            height="120px"
            max-height="120px"
          >
            <el-table-column label="工艺名称" prop="processName" width="150" align="center">
              <template slot-scope="scope">
                <span style="font-size:20px;">{{ scope.row.processName }}</span>
              </template>
            </el-table-column>
            <el-table-column label="工艺要求" prop="cutSop" align="center">
              <template slot-scope="scope">
                <el-input
                  v-model="scope.row.cutSop"
                  :readonly="myReadonly"
                  size="mini"
                  type="textarea"
                  style="font-size: 18px;"
                />
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
      <!-- 印刷 -->
      <div v-if="module=='print'" class="prepress_box process_box">
        <div class="left_option">
          <label> 印刷</label>
        </div>
        <div id="proc_table" class="process_table">
          <el-table
            id="none_bg_bor_sel"
            size="mini"
            stripe
            :data="currentPart.pricingPrintDtoList"
            style="width: 100%"
            height="120px"
            max-height="120px"
          >
            <el-table-column label="工艺名称" prop="processName" width="150" align="center">
              <template slot-scope="scope">
                <span style="font-size:20px;">{{ scope.row.processName }}</span>
              </template>
            </el-table-column>
            <el-table-column label="工艺要求" align="center">
              <template slot-scope="scope">
                <el-input
                  v-model="scope.row.sop"
                  :readonly="myReadonly"
                  type="textarea"
                  size="mini"
                  style="font-size:18px;"
                />
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
      <!-- 印后 -->
      <div v-if="module=='after'" class="prepress_box process_box">
        <div class="left_option">
          <label> 印后</label>
        </div>
        <div id="proc_table" class="process_table">
          <el-table
            id="none_bg_bor_sel"
            size="mini"
            stripe
            :data="currentPart.pricingAfterDtoList"
            style="width: 100%"
            height="120px"
            max-height="120px"
          >
            <el-table-column label="工艺名称" prop="processName" width="150" align="center">
              <template slot-scope="scope">
                <span style="font-size:20px;">{{ scope.row.processName }}</span>
              </template>
            </el-table-column>
            <el-table-column label="工艺要求" align="center">
              <template slot-scope="scope">
                <el-input
                  v-model="scope.row.sop"
                  :readonly="myReadonly"
                  size="mini"
                  type="textarea"
                  style="font-size:18px;"
                />
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
      <!-- 成型 -->
      <div v-if="module=='molding'" class="prepress_box process_box">
        <div class="left_option">
          <label> 成型</label>
        </div>
        <div id="proc_table" class="process_table">
          <el-table
            id="none_bg_bor_sel"
            size="mini"
            stripe
            :data="formings"
            style="width: 100%"
            height="120px"
            max-height="120px"
          >
            <el-table-column label="工艺名称" prop="processName" width="150" align="center">
              <template slot-scope="scope">
                <span style="font-size:20px;">{{ scope.row.processName }}</span>
              </template>
            </el-table-column>
            <el-table-column label="工艺要求" align="center">
              <template slot-scope="scope">
                <el-input
                  v-model="scope.row.sop"
                  :readonly="myReadonly"
                  size="mini"
                  type="textarea"
                  style="font-size:18px;"
                />
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </div>
    <span slot="footer" class="dialog-footer">
      <el-button type="primary" @click="save">关闭</el-button>
    </span>
  </el-dialog>
</template>

<script>
export default {
  name: 'SopDialog',
  props: {
    readOnly: {
      type: Boolean,
      default: false
    },
    showMesSave: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      wATERMARKOrcut: '裁切',
      currentPart: [],
      formings: [],
      cutDtos: [
        {
          processName: '裁切',
          cutSop: ''
        }
      ],
      dialogVisible: false,
      currentParams: {},
      myReadonly: false,
      module: ''
    }
  },

  methods: {
    save() {
      if (!this.readOnly && !this.showMesSave) {
        this.$parent.getCutSop(this.cutDtos[0].cutSop)
      }

      this.dialogVisible = false
    },
    mesSave() {
      this.$parent.saveSop(this.cutDtos[0].cutSop)
      this.dialogVisible = false
    },
    openDialog(params, module, processName) {
      // 避免修改父组件变量 子组件赋值
      this.myReadonly = this.readOnly
      this.module = module
      this.processName = processName
      console.log('params=====', params)
      if (
        params.state === 'SUBMITTED' ||
        params.state === 'REVIEWED' ||
        params.state === 'FINISHED'
      ) {
        this.myReadonly = true
      } else {
        this.myReadonly = false
      }
      // 核报价
      if (params.hasOwnProperty('module') && params.module === 'pricing') {
        if (params.form.state === 'REVIEWED') {
          this.myReadonly = true
        } else {
          this.myReadonly = false
        }
      }
      if (params.hasOwnProperty('businessType') && params.businessType === 'WATERMARK') {
        this.wATERMARKOrcut = '瓦楞'
        this.cutDtos[0].processName = '瓦楞制作'
      } else {
        this.wATERMARKOrcut = '裁切'
        this.cutDtos[0].processName = '裁切'
      }

      // mes调用
      if (this.showMesSave) {
        this.myReadonly = false
      }

      this.cutDtos[0].cutSop = params.currentPart.cutSop
      this.currentPart = params.currentPart
      this.formings = params.pricingFormingDtoList
      this.currentParams = params

      // 工艺过滤
      if (this.module == 'plate') { // 印前
        this.currentPart.pricingPrepressDtoList = this.currentPart.pricingPrepressDtoList.filter(item => {
          return item.processName == this.processName
        })
      } else if (this.module == 'plancut') { // 切纸

      } else if (this.module == 'print') { // 印刷 报业
        this.currentPart.pricingPrintDtoList = this.currentPart.pricingPrintDtoList.filter(item => {
          return item.processName == this.processName
        })
      } else if (this.module == 'after') { // 印后
        this.currentPart.pricingAfterDtoList = this.currentPart.pricingAfterDtoList.filter(item => {
          return item.processName == this.processName
        })
      } else if (this.module == 'molding') {
        this.formings = this.formings.filter(item => {
          return item.processName == this.processName
        })
      }

      this.dialogVisible = true
    },

    beforeClose() {
      this.dialogVisible = false
    }
  }
}
</script>

<style lang="scss" scoped>
.sop_edition {
  font-size: 16px;
}

.sop_con {

  // 工艺框通用样式
  .process_box {
    padding: 3px;
    margin-top: 3px;
    width: 100%;
    background-color: #999da5;
    border-radius: 4px;
    border: solid 1px #ffffff;
    display: flex;

    .left_option {
      height: 100%;
      color: #fff;
      text-align: center;
      display: flex;
      justify-content: space-around;
      flex-direction: column;
      width: 25px;

      label {
        font-size: 14px;
        // margin-top: 10px;
      }

      .option {
        color: #fff;
        font-size: 12px;

        &:hover {
          color: turquoise;
        }

        &:active {
          color: dodgerblue;
        }
      }

      .trans {
        margin-right: 2px;
        transform: rotate(90deg);
      }
    }

    .process_table {
      width: calc(100% - 25px);
    }
  }

  // 印前
  .prepress_box {
    height: 130px;
    ::v-deep .el-textarea__inner{
      min-height: 97px;
      height: 97px;
    }
    .left_option {
      height: 100%;
    }

    .process_table {
      .archive_info {
        margin-top: 1px;
        height: 18px;
        line-height: 18px;
        width: 100%;
        display: flex;
        justify-content: space-between;

        .archive_info_item {
          font-size: 12px;
          background: #fff;
          border-radius: 3px;
          border: solid 1px #ffffff;
          display: flex;

          span {
            margin-left: 6px;
          }

          .archive_info_item_input {
            flex: 1;
          }
        }

        .archive_name {
          width: 179px;
        }

        .archive_num {
          width: 183px;
          margin-left: 4px;
        }

        .beizhu {
          flex: 1;
          margin-left: 4px;
        }
      }
    }
  }

  // 裁切
  .cut_box {
    height: 61px;
  }
}
</style>

<style lang="scss">
// 复写表格
#proc_table {
  tbody {
    background-color: #ececec;
  }

  .el-table__body-wrapper {
    border-radius: 4px;
    background: #fafafa;
  }

  .el-table {
    background-color: transparent;
  }

  .el-table th.is-leaf,
  .el-table td {
    border-bottom: none;
  }

  .el-table::before,
  .el-table--group::after,
  .el-table--border::after {
    content: "";
    position: absolute;
    background-color: transparent;
    z-index: 1;
  }

  .el-table tr {
    height: 21px;
    line-height: 21px;
    background-color: transparent;
  }

  .el-table th {
    background-color: #999da5;
    color: #fff;
  }

  .el-table th>.cell {
    border-radius: 2px;
    border: solid 1px rgba(0, 0, 0, 0.15);
  }

  .el-table--mini th,
  .el-table--mini td {
    padding: 0;
  }

  .el-table-column--selection .cell {
    padding-left: 10px;
    padding-right: 10px;
  }

  .el-table__row--striped {
    background: #ececec;
  }

  .el-checkbox__inner {
    width: 12px;
    height: 12px;
  }

  // 没有数据时显示文字颜色
  .el-table__empty-text {
    color: #888;
  }

  .el-table .cell {
    line-height: 21px;
    // 表头文字过长省略
    word-break: keep-all;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
}

#none_bg_bor_sel {
  .el-input--mini .el-input__inner {
    height: 18px;
    line-height: 18px;
    border: none !important;
    background: none !important;
  }

  .el-input__suffix {
    top: 1px;
  }

  .el-input--mini .el-input__icon {
    line-height: 20px;
  }

  .el-select .el-input .el-select__caret {
    font-size: 12px;
  }
}
</style>
