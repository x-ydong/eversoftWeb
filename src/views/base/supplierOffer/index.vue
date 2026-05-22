<template>
  <div class="app-container">
    <div class="headerSearch">
      <div>
        <el-form ref="headerForm" inline :model="params" label-width="80px">
          <el-form-item>
            <el-select
              v-model="params.supplierId"
              filterable
              clearable
              placeholder="请选择供应商"
              @change="getSupplierDetails"
            >
              <el-option
                v-for="item in supplierOptions"
                :key="item.value"
                :label="item.label"
                :value="item.key"
              />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-select
              v-model="params.corrugatedId"
              filterable
              clearable
              placeholder="请选择瓦别"
              @change="getTableData"
            >
              <el-option
                v-for="item in corrugatedStateSelect"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="综合搜索">
            <el-input
              v-model="params.blurry"
              style="width: 200px"
              placeholder="请输入内容"
            />
          </el-form-item>

          <el-button
            size="mini"
            icon="el-icon-search"
            type="success"
            @click="getTableData"
          >搜索</el-button>
          <el-button
            style="margin-left: 0"
            size="mini"
            icon="el-icon-refresh-left"
            type="warning"
            @click="resetParams"
          >
            重置</el-button>
        </el-form>
      </div>
      <div style="display: flex; flex-direction: row">
        <el-button
          v-permission="['admin', 'supplierOffer:add']"
          size="mini"
          type="primary"
          @click="addTable"
        >添加</el-button>
      </div>
    </div>
    <el-form :model="supplierDetails" inline>
      <div class="formHeader">
        <el-form-item prop="supplierName" label="供应商:">
          <div style="min-width: 60px; margin-right: 15px">
            {{ supplierDetails.supplierName }}
          </div>
        </el-form-item>
        <el-form-item prop="address" label="地址:">
          <div style="min-width: 60px; margin-right: 15px">
            {{ supplierDetails.address }}
          </div>
        </el-form-item>
        <el-form-item prop="linkman" label="联系人:">
          <div style="min-width: 60px; margin-right: 15px">
            {{ supplierDetails.linkman }}
          </div>
        </el-form-item>
        <el-form-item prop="tel" label="联系电话:">
          <div style="min-width: 60px; margin-right: 15px">
            {{ supplierDetails.tel }}
          </div>
        </el-form-item>
        <el-form-item
          v-permission="['admin', 'supplierOffer:price']"
          label="调价:"
        >
          <el-input
            v-model="riseFull"
            v-permission="['admin', 'supplierOffer:price']"
            :disabled="!params.corrugatedId"
            style="width: 80px"
            oninput="value = (value.match(/^[0-9]+(\.[0-9]{0,2})?/g) ?? [&quot;&quot;])[0]"
          >
            <i
              slot="suffix"
              style="margin-right: 10px; font-style: normal"
            >元</i>
          </el-input>
          <el-button
            :disabled="!params.corrugatedId"
            icon="el-icon-plus"
            size="mini"
            type="primary"
            @click="priceChange('plus')"
          />
          <el-button
            :disabled="!params.corrugatedId"
            icon="el-icon-minus"
            size="mini"
            type="primary"
            @click="priceChange('minus')"
          />
        </el-form-item>
      </div>
      <el-table
        v-loading="tableLoading"
        :data="tableData"
        border
        class="tableCenter"
        style="width: 100%"
      >
        <el-table-column prop="index" label="序号" width="50" align="center" />
        <template v-for="(item, index) in tableColumn">
          <el-table-column
            v-if="item.display"
            :key="index"
            :prop="item.field"
            :label="item.title"
            show-overflow-tooltip
            align="center"
          >
            <template slot-scope="scope">
              <el-form-item :prop="item.field">
                <el-input
                  v-if="
                    item.field == 'squarePrice' ||
                      item.field == 'price' ||
                      item.field == 'edgeDamageLength' ||
                      item.field == 'edgeDamageWidth'
                  "
                  v-model="scope.row[scope.column.property]"
                  style="width: 100%"
                  oninput="value = (value.match(/^[0-9]+(\.[0-9]{0,3})?/g) ?? [&quot;&quot;])[0]"
                />
                <div
                  v-else-if="item.field == 'inCorrugatedName'"
                  style="color: #42446"
                >
                  {{ scope.row[scope.column.property] }}
                </div>
                <el-select
                  v-else-if="item.field == 'corrugatedId'"
                  v-model="scope.row.corrugatedId"
                  filterable
                  placeholder="请选择瓦别"
                >
                  <el-option
                    v-for="el in corrugatedStateSelect"
                    :key="el.value"
                    :label="el.label"
                    :value="el.value"
                    @click.native="selectChange(scope.row, el)"
                  />
                </el-select>
                <el-input
                  v-else
                  v-model="scope.row[scope.column.property]"
                  style="width: 100%"
                />
                <span slot="error" slot-scope="scope" class="errorSpan">{{
                  scope.error
                }}</span>
              </el-form-item>
            </template>
          </el-table-column>
        </template>
        <el-table-column fixed="right" label="操作" width="300" align="center">
          <template slot-scope="scope">
            <el-button
              v-permission="['admin', 'supplierOffer:add']"
              size="mini"
              type="primary"
              :disabled="
                !(
                  scope.row.outCorrugatedName &&
                  scope.row.corrugatedId &&
                  scope.row.edgeDamageLength &&
                  scope.row.edgeDamageWidth &&
                  scope.row.squarePrice &&
                  scope.row.price
                )
              "
              :loading="saveLoading"
              @click="save(scope.row)"
            >保存</el-button>
            <el-popconfirm
              title="这是一段内容确定删除吗？"
              @confirm="del(scope.row)"
            >
              <el-button
                v-if="!(!params.supplierId || !scope.row.id)"
                icon="el-icon-delete"
                slot="reference"
                v-permission="['admin', 'supplierOffer:del']"
                :disabled="!params.supplierId || !scope.row.id"
                type="danger"
                size="mini"
              >删除
              </el-button>
            </el-popconfirm>
            <el-button
              v-if="!scope.row.id"
              size="mini"
              @click="cancel(scope.$index)"
            >取消</el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination
        :page-size.sync="params.size"
        :total="total"
        :current-page.sync="params.current"
        style="margin-top: 8px;"
        layout="total, prev, pager, next, sizes"
        @size-change="getTableData"
        @current-change="getTableData"
      />
    </el-form>
  </div>
</template>

<script>
import * as supplierOffer from '@/api/base/supplierOffer'
import request from '@/utils/request'
import { downloadFile } from '@/utils'

import { getToken } from '@/utils/auth'
var priceRules = (rule, value, callback) => {
  if (value <= 0) {
    return callback(new Error('价格必须大于0'))
  }
  {
    callback()
  }
}
export default {
  name: 'SupplierOffer',
  data() {
    return {
      importLoading: false,
      baseUrl:
        process.env.NODE_ENV === 'development'
          ? process.env.VUE_APP_BASE_API
          : window.BASE_URL,
      importExcelUpdateUrl: '/erp/supplierPricing/importExcel',
      upDataDownLoading: false,
      tableLoading: false,
      riseFull: 0,
      params: {
        supplierId: null,
        blurry: null,
        current: 1,
        size: 10,
        corrugatedId: null
      },
      total: 0,
      tableData: [],
      tableColumn: [
        {
          display: true,
          field: 'outCorrugatedName',
          title: '外部代码',
          width: null
        },
        {
          display: true,
          field: 'inCorrugatedName',
          title: '内部代码',
          width: null
        },
        {
          display: true,
          field: 'corrugatedId',
          title: '瓦别',
          width: null
        },
        { display: true, field: 'squarePrice', title: '平方价', width: null },
        {
          display: true,
          field: 'edgeDamageLength',
          title: '边损长',
          width: null
        },
        {
          display: true,
          field: 'edgeDamageWidth',
          title: '边损宽',
          width: null
        },
        { display: true, field: 'price', title: '参考价', width: null }
      ],
      supplierOptions: [],
      supplierDetails: {},
      saveLoading: false,
      // 外部代码下拉框数据
      outercCodeOptions: [],
      // 内部代码下拉框数据
      insideCodeOptions: [],
      // 瓦别下拉框
      corrugatedStateSelect: []
    }
  },
  computed: {
    headers() {
      return {
        db: sessionStorage.getItem('dbName')
          ? sessionStorage.getItem('dbName')
          : '’',
        Authorization: getToken(),
        Accept: 'application/json, text/plain, */*'
      }
    }
  },
  created() {
    this.getSupplier()
    this.getCorrugatedStateSelect()
  },
  methods: {
    //  获取表格数据
    async getTableData() {
      this.tableLoading = true
      const res = await supplierOffer.getTable(this.params)
      if (res.success) {
        res.data.content.forEach((item, index) => {
          this.$set(item, 'index', index + 1)
        })
        this.tableData = res.data.content
        this.total = res.data.totalElements
        this.tableLoading = false
      } else {
        this.tableLoading = false
      }
    },
    // 获取供应商
    async getSupplier() {
      const res = await supplierOffer.getSupplier()
      if (res.success) {
        this.supplierOptions = res.data.content
        this.params.supplierId = this.supplierOptions[0].key
        this.getSupplierDetails(this.params.supplierId)
      }
    },
    // 停用
    async del(row) {
      const res = await supplierOffer.del(row.id)
      if (res.success) {
        this.$message({
          message: '删除成功',
          type: 'success'
        })
        this.getTableData()
      }
    },
    // 取消 未保存添加的任务取消移出
    cancel(index) {
      const arr = this.tableData.filter((item, idx) => {
        return idx !== index
      })
      arr.forEach((item, index) => {
        this.$set(item, 'index', index + 1)
      })
      this.tableData = [...arr]
    },
    // 添加
    addTable() {
      this.tableData.push({
        index: this.tableData.length + 1,
        edgeDamageLength: '',
        edgeDamageWidth: '',
        gmtCreate: '',
        gmtModified: '',
        id: '',
        inCorrugatedName: '',
        outCorrugatedName: '',
        pid: '',
        price: '',
        squarePrice: '',
        supplierId: this.params.supplierId,
        supplierName: '',
        corrugatedId: null
      })
    },
    // 保存
    async save(row) {
      this.saveLoading = true
      const res = await supplierOffer.save(row)
      if (res.success) {
        this.$message({
          message: '保存成功',
          type: 'success'
        })
        this.getTableData()
        this.saveLoading = false
      } else {
        this.saveLoading = false
      }
    },
    // 调价
    priceChange(type) {
      if (this.riseFull) {
        if (type == 'plus') {
          this.tableData.forEach((item) => {
            item.squarePrice = Number(item.squarePrice) + Number(this.riseFull)
          })
        } else {
          this.tableData.forEach((item) => {
            if (Number(item.squarePrice) - Number(this.riseFull) > 0) {
              item.squarePrice =
                Number(item.squarePrice) - Number(this.riseFull)
            } else {
              item.squarePrice = 0
            }
          })
        }
      }
    },
    // 重置请求
    resetParams() {
      this.params = {
        supplierId: null,
        blurry: null,
        current: 1,
        size: 10,
        corrugatedId: null
      }
      this.params.supplierId = this.supplierOptions[0].key
      this.getSupplierDetails(this.params.supplierId)
      this.getTableData()
    },
    // 获取供应商详情
    async getSupplierDetails(id) {
      const res = await supplierOffer.getSupplierDetails(id)
      if (res.success) {
        this.supplierDetails = res.data.content
      }
      this.getTableData()
    },
    // 获取瓦别下拉框
    async getCorrugatedStateSelect() {
      const res = await supplierOffer.getCorrugatedStateSelect()
      if (res.success) {
        this.corrugatedStateSelect = res.data.content
      }
    },
    // 瓦别改变
    selectChange(row, item) {
      row.outCorrugatedName
      let str = ''
      if (row.outCorrugatedName) {
        str = row.outCorrugatedName.split('-')[0]
        str = str + '-' + item.label
        console.log(str)
      } else {
        str = '-' + item.label
      }
      this.$set(row, 'outCorrugatedName', str)
    }
  }
}
</script>

<style lang="scss" scoped>
.headerSearch {
  margin-bottom: 20px;
}

.formHeader {
  padding: 16px 55px 0;
  background-color: #e2e0e1;

  ::v-deep .el-form-item__content {
    font-size: 18px;
  }
}

.tableCenter {
  .el-input ::v-deep .el-input__inner {
    text-align: center;
  }

  ::v-deep .el-form-item__content {
    display: flex;
    flex-direction: column;

    span {
      font-size: 10px;
      color: red;
      line-height: 15px;
      text-align: left;
    }
  }

  ::v-deep .el-form-item {
    margin-bottom: 0 !important;
  }
}
</style>
