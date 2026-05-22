<template>
  <div class="app-container">
    <stamp v-if="state == 'DELETED'" />
    <div class="buttons">
      <!-- 上部,自定义表单 -->
      <el-form label-width="100px" class="formUpper">
        <el-form-item label="工单号">
          <el-input
            v-model="formUpper.workCode"
            size="mini"
            style="width: 150px"
          />
        </el-form-item>
        <el-form-item label="复卷单号">
          <el-input
            v-model="formUpper.code"
            size="mini"
            style="width: 150px"
          />
        </el-form-item>
        <el-form-item label="成品简称">
          <el-input
            v-model="formUpper.prodName"
            size="mini"
            style="width: 150px"
          />
          <!-- <el-select
            v-model="formUpper.prodName"
            placeholder="请选择"
            clearable
            style="width: 150px"
          >
            <el-option
              v-for="option in prodName"
              :key="option.key"
              :value="option.value"
              :label="option.label"
            />
          </el-select> -->
        </el-form-item>
        <el-form-item label="交货时间">
          <el-date-picker
            v-model="formUpper.deliveryTime"
            size="mini"
            type="date"
            placeholder="选择日期"
            style="width: 150px"
            value-format="yyyy-MM-dd"
          />
        </el-form-item>
        <el-form-item label="客户名称">
          <el-input
            v-model="formUpper.customerName"
            size="mini"
            style="width: 150px"
          />
          <!-- <el-select
            v-model="formUpper.customerName"
            placeholder="请选择"
            clearable
            style="width: 150px"
          >
            <el-option
              v-for="option in customerName"
              :key="option.key"
              :value="option.value"
              :label="option.label"
            />
          </el-select> -->
        </el-form-item>
        <el-form-item label="印刷机">
          <el-input
            v-model="formUpper.machineName"
            size="mini"
            style="width: 150px"
          />
        </el-form-item>
      </el-form>
    </div>

    <div class="buttons">
      <el-tabs
        v-model="activeName"
        type="card"
        editable
        @tab-remove="removeTab"
      >
        <el-tab-pane
          v-for="(item, index) in formUpper.rcSendMaterialDtoList"
          :key="index"
          :label="item.materialName"
          :name="index.toString()"
        >
          <el-form
            :ref="item"
            label-width="100px"
            class="formUpper"
            :model="item"
            :rules="rules"
          >
            <el-form-item label="原料编码">
              <el-input
                v-model="item.materialCode"
                size="mini"
                style="width: 150px"
              />
            </el-form-item>
            <el-form-item label="原料名称">
              <el-input
                v-model="item.materialName"
                size="mini"
                style="width: 150px"
              />
            </el-form-item>
            <el-form-item label="原料规格">
              <el-input
                v-model="item.materialSize"
                size="mini"
                style="width: 150px"
              />
            </el-form-item>
            <el-form-item label="领料数量" prop="number">
              <el-input
                v-model="item.number"
                size="mini"
                style="width: 150px"
              />
            </el-form-item>
            <el-form-item label="单位">
              <el-select
                v-model="item.materialUnit"
                placeholder="请选择"
                clearable
                style="width: 150px"
              >
                <el-option
                  v-for="option in materialUnit"
                  :key="option.key"
                  :value="option.value"
                  :label="option.label"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="批次号">
              <el-select
                v-model="item.batchNo"
                placeholder="请选择"
                clearable
                style="width: 150px"
                @visible-change="getbatchNo"
              >
                <el-option
                  v-for="option in batchNo"
                  :key="option.key"
                  :value="option.value"
                  :label="option.value"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="要求完工" prop="reqTime">
              <el-date-picker
                v-model="item.reqTime"
                size="mini"
                type="datetime"
                placeholder="选择日期"
                style="width: 150px"
                value-format="yyyy-MM-dd HH:mm:ss"
              />
            </el-form-item>
            <el-form-item label="是否等分">
              <el-radio
                v-model="item.isEquals"
                :label="true"
                @change="denfen(item)"
              >等分</el-radio>
              <el-radio v-model="item.isEquals" :label="false">不等分</el-radio>
            </el-form-item>
          </el-form>

          <el-table :data="item.rcPartDtoList" style="width: 1050px">
            <el-table-column label="部件">
              <template slot-scope="scope">
                <span>
                  <el-input
                    v-model="scope.row.workPartName"
                    size="mini"
                    placeholder="请输入内容"
                  />
                </span>
              </template>
            </el-table-column>

            <el-table-column label="复卷规格">
              <template slot-scope="scope">
                <span>
                  <el-input
                    v-model="scope.row.rollSize"
                    size="mini"
                    placeholder="请输入内容"
                    :disabled="
                      Boolean(scope.row.cutSize) ||
                        Boolean(scope.row.cutNumber)
                    "
                  />
                </span>
              </template>
            </el-table-column>

            <el-table-column label="分切尺寸">
              <template slot-scope="scope">
                <span>
                  <el-input
                    v-model="scope.row.cutSize"
                    size="mini"
                    placeholder="请输入内容"
                    :disabled="
                      Boolean(scope.row.rollSize) ||
                        Boolean(scope.row.rollNumber)
                    "
                  />
                </span>
              </template>
            </el-table-column>

            <el-table-column label="米数">
              <template slot-scope="scope">
                <span>
                  <el-input
                    v-model="scope.row.meterNumber"
                    size="mini"
                    placeholder="请输入内容"
                  />
                </span>
              </template>
            </el-table-column>

            <el-table-column label="公斤">
              <template slot-scope="scope">
                <span>
                  <el-input
                    v-model="scope.row.kgNumber"
                    size="mini"
                    placeholder="请输入内容"
                  />
                </span>
              </template>
            </el-table-column>

            <el-table-column label="分切数量">
              <template slot-scope="scope">
                <span>
                  <el-input
                    v-model="scope.row.cutNumber"
                    size="mini"
                    placeholder="请输入内容"
                    :disabled="
                      Boolean(scope.row.rollSize) ||
                        Boolean(scope.row.rollNumber)
                    "
                  />
                </span>
              </template>
            </el-table-column>

            <el-table-column label="复卷数量">
              <template slot-scope="scope">
                <span>
                  <el-input
                    v-model="scope.row.rollNumber"
                    size="mini"
                    placeholder="请输入内容"
                    :disabled="
                      Boolean(scope.row.cutSize) ||
                        Boolean(scope.row.cutNumber)
                    "
                  />
                </span>
              </template>
            </el-table-column>

            <el-table-column label="去向" width="160px;">
              <template slot-scope="scope">
                <span>
                  <el-radio
                    v-model="scope.row.whereabouts"
                    label="入库"
                  >入库</el-radio>
                  <el-radio
                    v-model="scope.row.whereabouts"
                    label="其他"
                  >其他</el-radio>
                </span>
              </template>
            </el-table-column>

            <el-table-column label="剩余原料还库" width="120px;">
              <template slot-scope="scope">
                <span>
                  <el-input
                    v-model="
                      scope.row.remainingMaterialNumber
                    "
                    size="mini"
                    placeholder="请输入内容"
                  />
                </span>
              </template>
            </el-table-column>

            <el-table-column label="还库数">
              <template slot-scope="scope">
                <span>
                  <el-input
                    v-model="
                      scope.row.returnInStorageNumber
                    "
                    size="mini"
                    placeholder="请输入内容"
                  />
                </span>
              </template>
            </el-table-column>

            <el-table-column fixed="right" label="操作" width="130">
              <template slot-scope="scope">
                <el-button
                  icon="el-icon-document-copy"
                  circle
                  @click="addthisSmall(item, scope.$index)"
                />
                <el-button
                  icon="el-icon-delete"
                  circle
                  @click="delSmall(item, scope.$index)"
                />
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </div>

    <div class="buttons">
      <el-form label-width="100px" class="formUpper">
        <el-form-item label="废料统计">
          <el-input
            v-model="formUpper.scrapNumber"
            size="mini"
            style="width: 150px"
          />
        </el-form-item>
        <el-form-item label="废料去向">
          <el-input
            v-model="formUpper.scrapWhereabouts"
            size="mini"
            style="width: 150px"
          />
        </el-form-item>
        <el-form-item label="备注">
          <el-input
            v-model="formUpper.remark"
            size="mini"
            style="width: 150px"
          />
        </el-form-item>
      </el-form>
    </div>
    <div class="buttons">
      <template v-for="(item, index) in add.buttonList">
        <el-button
          v-if="item.status.includes(state)"
          :key="index"
          style="margin-top: 5px"
          :type="item.col"
          size="mini"
          @click="handleBtnClick(item.type)"
        >{{ item.text }}</el-button>
      </template>
    </div>
  </div>
</template>

<script>
import Material from '@/components/material'
import { iframeLocation } from '@/utils/index.js'
import bus from '@/utils/bus'
import * as crudMat from '@/api/paperWork/rollCut'
import Extract from './Extract.vue'
import Stamp from '@/components/Stamp'

export default {
  components: {
    Stamp
  },
  props: {
    pageType: {
      type: String,
      default: ''
    },
    id: {
      type: String,
      default: ''
    },
    layerid: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      state: 'SAVED',
      rcPartDtoList: {
        workPartName: null,
        rollSize: null,
        meterNumber: null,
        kgNumber: null,
        cutSize: null,
        cutNumber: null,
        rollNumber: null,
        remainingMaterialNumber: null,
        returnInStorageNumber: null
      },
      activeName: '0',
      prodName: [],
      customerName: [],
      materialUnit: [],
      batchNo: [], // 批次号
      add: {
        buttonList: [
          {
            col: 'primary',
            type: 'importMaterial',
            text: '导入物料',
            status: ['SAVED']
          },
          {
            col: 'primary',
            type: 'extract',
            text: '提取工单',
            status: ['SAVED']
          },
          {
            col: '',
            type: 'save',
            text: '保存',
            status: ['SAVED']
          },
          {
            col: '',
            type: 'audit',
            text: '审核',
            status: ['SAVED']
          },
          {
            col: '',
            type: 'unreview',
            text: '反审核',
            status: ['REVIEWED']
          },
          {
            col: '',
            type: 'add',
            text: '新增部件',
            status: ['SAVED']
          },
          {
            col: '',
            type: 'close',
            text: '关闭',
            status: ['SAVED', 'REVIEWED', 'FINISHED', 'DELETED']
          }
        ]
      },
      formUpper: {
        rcSendMaterialDtoList: [
          {
            materialName: '新原料',
            materialCode: null,
            materialId: null,
            batchNo: null,
            isEquals: null,
            reqTime: null,
            gmtCreate: '',
            materialSize: null,
            number: null,
            rcPartDtoList: [
              {
                workPartName: null,
                rollSize: null,
                meterNumber: null,
                kgNumber: null,
                cutSize: null,
                cutNumber: null,
                remainingMaterialNumber: null,
                returnInStorageNumber: null,
                whereabouts: '入库'
              }
            ]
          }
        ],
        workCode: '',
        prodName: '',
        deliveryTime: '',
        customerName: '',
        machineName: '',
        scrapNumber: '',
        scrapWhereabouts: '',
        remark: ''
      },
      rules: {
        number: [
          {
            required: true,
            message: '必填项',
            trigger: 'blur'
          }
        ],
        reqTime: [
          {
            required: true,
            message: '必填项',
            trigger: 'blur'
          }
        ]
      }
    }
  },

  created() {
    // 初始化数据
    bus.$on('reception', this.reception)
    bus.$on('selectHistroyData', this.selectHistroyData)
  },
  destroyed() {
    bus.$off('reception')
    bus.$off('selectHistroyData')
  },
  mounted() {
    this.getprodName()
    this.getcustomerName()
    this.getmaterialUnit()
    this.getcutid()
  },
  methods: {
    denfen(item) {
      // console.log(item.materialSize);
      if (item.materialSize) {
        if (item.rcPartDtoList[0].cutSize || item.rcPartDtoList[0].cutNumber) {
          // this.formUpper.rcSendMaterialDtoList[0].isEquals=false
          // this.$message.warning("分切单不能等分")
          return
        } else {
        // console.log(item.materialSize.split("*"));
          const thisnumber = item.materialSize.split('*')
          // item.rcPartDtoList[0].rollSize = (thisnumber[0] / 2)+"*" + (thisnumber[1] / 2);
          item.rcPartDtoList[0].rollSize = (thisnumber[0] / 2)
        }
      }
    },
    getcutid() {
      if (this.id) {
        crudMat
          .cutid(this.id)
          .then((res) => {
            if (res.success) {
              this.formUpper = res.data.content
              if (this.formUpper.state) {
                this.state = this.formUpper.state
              }
            }
          })
          .catch(() => {})
      }
    },
    /**
     *下拉数据
     */
    getbatchNo() {
      crudMat
        .batchNo(this.formUpper.rcSendMaterialDtoList[this.activeName].materialId)
        .then((res) => {
          if (res.success) {
            this.batchNo = res.data.content
            // 初始化数据
          }
        })
        .catch(() => {})
    },
    getmaterialUnit() {
      crudMat
        .materialUnit()
        .then((res) => {
          if (res.success) {
            this.materialUnit = res.data.content
            // 初始化数据
          }
        })
        .catch(() => {})
    },
    /**
     *下拉数据
     */
    getprodName() {
      crudMat
        .prodName()
        .then((res) => {
          if (res.success) {
            this.prodName = res.data.content
            // 初始化数据
          }
        })
        .catch(() => {})
    },
    /**
     *下拉数据
     */
    getcustomerName() {
      crudMat
        .customerName()
        .then((res) => {
          if (res.success) {
            this.customerName = res.data.content
            // 初始化数据
          }
        })
        .catch(() => {})
    },
    addSmall() {
      this.formUpper.rcSendMaterialDtoList[this.activeName].rcPartDtoList.push(
        this.rcPartDtoList
      )
    },
    addthisSmall(item, index) {
      this.formUpper.rcSendMaterialDtoList[this.activeName].rcPartDtoList.push(
        JSON.parse(JSON.stringify(item.rcPartDtoList[index]))
      )
    },
    delSmall(it, e) {
      it.rcPartDtoList.splice(e, 1)
    },
    // 移除tab标签
    removeTab(e) {
      this.formUpper.rcSendMaterialDtoList.splice(e, 1)
      this.activeName = '0'
    },
    showMessage(_title, _message, _type) {
      this.$notify({
        title: _title,
        message: _message,
        type: _type
      })
    },
    /**
     *按钮click事件
     */
    handleBtnClick(val) {
      switch (val) {
        case 'importMaterial':
          // 打开导入物料窗口
          this.showImportMaterial()
          break
        case 'extract':
          // 提取工单
          this.$layer.iframe({
            content: {
              content: Extract,
              parent: this,
              data: {}
            },
            area: ['1100px', '700px'],
            title: '提取工单',
            shade: true,
            shadeClose: false,
            offset: iframeLocation(1100, 700),
            maxmin: false,
            resize: true
          })
          break
        case 'save':
          this.handleClickSave(val)
          break
        case 'audit':
          this.handleAudit()
          break
        case 'unreview':
          this.handleUnreview()
          break
        case 'add':
          this.addSmall()
          break
        case 'close':
          this.$layer.close(this.layerid)
          bus.$emit('refresh')
          break
        // case "submit":
        // 提交订单
        // this.doSaleOrderSubmit();
        // break;
        case 'edit_column':
          this.columnConfig()
          break
      }
    },
    /**
     *保存按钮操作
     */
    handleClickSave() {
      let save = false
      this.formUpper.rcSendMaterialDtoList.forEach((res) => {
        if (!res.reqTime) {
          this.$message.warning('请输入要求完工时间')
          return
        }
        if (!res.number) {
          this.$message.warning('请输入领料数量')
          return
        }
        res.rcPartDtoList.forEach((item) => {
          if (!item.workPartName) {
            this.$message.warning('请输入部件')
            save = false
            return
          }
          if (!item.meterNumber) {
            this.$message.warning('请输入米数')
            save = false
            return
          }
          if (!item.kgNumber) {
            this.$message.warning('请输入公斤')
            save = false
            return
          }
          // if (!item.cutSize) {
          // this.$message.warning("请输入分切尺寸");
          //   return;
          // }
          if (!item.cutSize && !item.rollSize) {
            this.$message.warning('请输入复卷规格或分切尺寸')
            save = false
            return
          }
          if (!item.cutNumber && item.cutSize) {
            this.$message.warning('请输入分切数量')
            save = false
            return
          }
          if (!item.rollNumber && item.rollSize) {
            this.$message.warning('请输入复卷数量')
            save = false
            return
          }
          // if (!item.rollSize) {
          // this.$message.warning("请输入复卷规格");
          //   return;
          // }
          save = true
        })
      })
      const params = this.formUpper
      if (!params || save == false) {
        return
      }
      crudMat
        .saleOrderSave(params)
        .then((res) => {
          if (res.success) {
            if (!this.id) {
              this.id = res.data.content.id
            }

            this.$message.success("保存成功！");
            // 初始化数据
            this.getcutid()
          }
        })
        .catch(() => {})
    },
    /**
     * 单据审核
     */
    handleAudit() {
      const params = this.formUpper
      if (!this.id) {
        this.$message.warning('请先输入必填项或者保存单据')
        return
      }
      crudMat
        .saleOrderReview(params)
        .then((res) => {
          if (res.success) {
            if (!this.id) {
              this.id = res.data.content.id
            }

            this.$message.success("审核成功！");
            // 初始化数据
            this.getcutid()
          }
        })
        .catch(() => {})
    },
    /**
     * 单据反审
     */
    handleUnreview() {
      const params = this.formUpper
      crudMat
        .saleOrderUnreview(params)
        .then((res) => {
          if (res.success) {
            if (!this.id) {
              this.id = res.data.content.id
            }

            this.$message.success("反审核成功！");
            // 初始化数据
            this.getcutid()
          }
        })
        .catch(() => {})
    },
    /**
     * 打开物料窗口
     */
    showImportMaterial() {
      // 拿对应的dialog数据
      this.layerId = this.$layer.iframe({
        content: {
          content: Material,
          parent: this,
          // data: { materialType: ["PRODUCT"] },
          data: {}
        },
        area: ['1000px', '740px'],
        title: '导入物料',
        shade: false,
        shadeClose: false,
        offset: iframeLocation(1000, 740),
        maxmin: false, // 开启最大化最小化
        resize: true // 允许拉伸
      })
    },
    // 提取工单拿到的数据
    selectHistroyData(data) {
      if (
        !data[0].rcSendMaterialDtoList ||
        data[0].rcSendMaterialDtoList === []
      ) {
        data[0].rcSendMaterialDtoList = this.rcSendMaterialDtoList
      }
      this.formUpper = data[0]
    },
    // 物料选择确定
    reception(selectedList) {
      // console.log(selectedList);
      selectedList.forEach((res) => {
        res.materialName = res.name
        res.materialSize = res.size
        res.materialCode = res.code
        if (!res.rcPartDtoList) {
          // console.log(this.rcPartDtoList);
          res.rcPartDtoList = [this.rcPartDtoList]
        }
      })
      this.formUpper.rcSendMaterialDtoList.unshift(...selectedList)
      this.$layer.close(this.layerId)
    }
  }
}
</script>

<style lang="scss" scoped>
.buttons {
  display: flex;
  justify-content: flex-start;
  margin-bottom: 10px;
  background-color: #e2e0e1;
  border-radius: 3px;
  padding: 5px;
}
.formUpper {
  display: flex;
  flex-wrap: wrap;
}
.material {
  position: absolute;
  right: 0;
  z-index: 999;
}
.documents-title {
  text-align: center;
  font-size: 24px;
  padding-bottom: 20px;
  font-weight: bold;
}
.documents-title-deleted {
  text-align: center;
  font-size: 19px;
  padding-bottom: 0px;
  padding-left: 2px;
  padding-right: 2px;
  font-weight: bold;
  color: red;
  border-width: 3px;
  border-width: initial;
  border-style: solid;
}
.app-container ::v-deep .el-divider--horizontal {
  margin: 10px 0;
}

::v-deep .el-button {
  color: #909399;
  background: #f4f4f5;
}
::v-deep .el-button:hover {
  color: #fff;
  background: #909399;
  border-color: #606266;
}
::v-deep .el-button--primary {
  border-color: transparent;
}

::v-deep .el-button--warning {
  border-color: transparent;
}
::v-deep .el-table tr {
  background: #e2e0e1;
}

::v-deep .el-table th {
  background-color: #999da5;
  color: #fff;
}

::v-deep .el-table th > .cell {
  border-radius: 2px;
  // border: solid 1px rgba(0, 0, 0, 0.15);
}

::v-deep .el-table--mini th,
::v-deep .el-table--mini td {
  padding: 0;
}
</style>
