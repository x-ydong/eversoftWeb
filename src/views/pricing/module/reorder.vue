<template>
  <el-dialog
    class="die_select"
    append-to-body
    :close-on-click-modal="false"
    :before-close="beforeClose"
    :visible="dialogVisible"
    width="960px"
  >
    <div class="die_con">
      <div class="search_header">
        <el-select v-model="query.customerId" size="mini" clearable filterable placeholder="请选择客户" style="width:150px" class="filter-item" @visible-change="queryCus($event)" @change="queryListData(query)">
          <el-option
            v-for="item in customers"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          />
        </el-select>
        <el-select
          v-model="query.modelId"
          clearable
          size="mini"
          placeholder="成品类别"
          class="filter-item"
          @change="queryListData"
          @visible-change="queryModel"
        >
          <el-option
            v-for="item in modelTypes"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          />
        </el-select>
        <el-select v-model="dateType" size="mini" class="filter-item" placeholder="请选择日期类型" style="width:170px">
          <el-option
            v-for="item in dateOptions "
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
        <date-range-picker v-model="date" class="date-item" size="mini" />
        <el-select
          v-model="query.states"
          clearable
          multiple
          size="small"
          placeholder="状态"
          class="filter-item"
          style="width: 120px"
          @change="queryListData(query)"
          @visible-change="queryStates"
        >
          <el-option
            v-for="item in status"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
        <el-input v-model="query.blurry" clearable size="mini" placeholder="请输入搜索内容" style="width: 160px;" class="filter-item" @keyup.enter.native="queryListData(query)" />
        <el-button
          size="mini"
          icon="el-icon-search"
          @click="queryListData(query)"
        >查询</el-button>
      </div>
      <div class="cus_table">
        <el-table
          border
          highlight-current-row
          :data="dataList"
          style="width: 100%"
          @current-change="handleCurrentChange"
        >
          <el-table-column prop="customerName" label="客户名称" />
          <el-table-column prop="code" label="工单号" />
          <el-table-column prop="modelType" label="成品类别" />
          <el-table-column prop="prodName" label="成品名称" />
          <el-table-column label="成品尺寸">
            <template slot-scope="scope">
              <span>{{ scope.row.prodLength }}*{{ scope.row.prodWidth }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="orderNumber" label="订单数量" />
          <el-table-column prop="gmtCreate" :show-overflow-tooltip="true" label="开单时间" />
          <el-table-column prop="state" label="状态" >
            <template slot-scope="scope">
              <span>{{ scope.row[scope.column.property] | filterState(scope.column.property) }}</span>
            </template>
          </el-table-column>
        </el-table>
        <el-pagination
          small
          layout="prev, pager, next"
          :total="total"
          :page-size.sync="query.size"
          :current-page.sync="query.current"
          @current-change="pageChange"
        />
      </div>
    </div>
    <span slot="footer" class="dialog-footer">
      <el-button @click="dialogVisible = false">取 消</el-button>
      <el-button type="primary" @click="submitSelect">确 定</el-button>
    </span>
  </el-dialog>
</template>

<script>
import { queryAll } from '@/api/base/workModel'
import DateRangePicker from '@/components/DateRangePicker'
import { initData } from '@/api/data'
import { EnumToArray } from '@/utils/common-function'
import EnumInterface from '@/api/enum'
import { reorder } from '@/api/production/workSheet'
export default {
  name: 'Reorder',
  components: {
    DateRangePicker
  },
  props: {
    newForm: {
      required: true,
      type: Object
    }
  },  
  filters: {
    filterState(val, val2) {
      if (val && val2 == 'state') {
        let state = ''
        switch (val) {
          case 'SAVED':
            state = '保存'
            break
          case 'SUBMITTED':
            state = '提交'
            break
          case 'REVIEWED':
            state = '审核'
            break
          case 'FINISHED':
            state = '完成'
            break
          case 'DELETED':
            state = '作废'
            break
          case 'OVER':
            state = '结束'
            break
        }
        return state
      } else {
        return val
      }
    }
  },
  data() {
    return {
      modelTypes: [],
      date: '',
      // 日期类型标识--0:创建 1：近期
      dateType: 0,
      dateOptions: [
        { value: 0,
          label: '创建日期' },
        // { value: 1,
        //   label: '开单日期' },
        // { value: 2,
        //   label: '提交日期' }
      ],
      status: [
        {
          value: 'SAVED',
          label: '保存'
        },
        {
          value: 'REVIEWED',
          label: '审核'
        },
        {
          value: 'SUBMITTED',
          label: '提交'
        },
        {
          value: 'FINISHED',
          label: '完成'
        },
        {
          value: 'DELETED',
          label: '作废'
        }
      ],
      dialogVisible: false,
      query: {
        current: 1,
        size: 10
      },
      dataList: [],
      selectedRow: {},
      total: null,
      customers: []
    }
  },
  watch: {
    // 监听日期选择
    date(val) {
      this.dateType === 0 ? this.$set(this.query, 'gmtCreate', val) : this.dateType === 1 ? this.$set(this.query, 'workCreateTime', val) : this.$set(this.query, 'deliveryTime', val)
    },

    // 监听日期类型
    dateType(val) {
      // 如果以选择日期，改变日期类型
      if (this.date !== '' && this.date !== 'null') {
        // 清除query对象中已存在的字段
        this.query.gmtCreate ? this.$delete(this.query, 'gmtCreate') : this.query.workCreateTime ? this.$delete(this.query, 'workCreateTime') : this.$delete(this.query, 'deliveryTime')
        // 重新添加新的属性
        val === 0 ? this.$set(this.query, 'gmtCreate', this.date) : val === 1 ? this.$set(this.query, 'workCreateTime', this.date) : this.$set(this.query, 'deliveryTime', this.date)
      }
    },

    'query.customerId': {
      handler() {
        if (this.query.customerId === '' || this.query.customerId === null) {
          this.$delete(this.query, 'customerId')
        }
      }
    },

    'query.modelId': {
      handler() {
        if (this.query.modelId === '' || this.query.modelId === null) {
          this.$delete(this.query, 'modelId')
        }
      }
    },

    'query.states': {
      handler() {
        if (this.query.states === '' || this.query.states === null) {
          this.$delete(this.query, 'states')
        }
      }
    }
  },
  methods: {
    submitSelect() {
      const arr = Object.keys(this.selectedRow)
      if (arr.length === 0) {
        this.$message.warning('请选择一条数据！')
        return
      }
      this.newForm.state = 'SAVED'
      this.newForm.produceState = 'NO'
      for(const i in this.selectedRow.pricingFormingDtoList){
        this.selectedRow.pricingFormingDtoList[i].id = null;
      }
      for(const i in this.selectedRow.pricingMaterialDtoList){
        this.selectedRow.pricingMaterialDtoList[i].id = null;
      }
      for(const i in this.selectedRow.pricingPartDtoList){
        this.selectedRow.pricingPartDtoList[i].id = null
      }
      this.newForm.pricingFormingDtoList = this.selectedRow.pricingFormingDtoList;
      this.newForm.pricingMaterialDtoList = this.selectedRow.pricingMaterialDtoList;
      this.newForm.pricingPartDtoList = this.selectedRow.pricingPartDtoList;
      this.dialogVisible = false
      // 返回表单信息
      this.newForm.pricingPartDtoList.forEach((data,index)=>{
        this.$set(data, 'id', index.toString())
      })
      // console.log(this.newForm,'翻单数据') ;return;
      this.$parent.getReOrderForm(this.newForm)
    },

    openDialog(customerId, prodId) {
      this.$set(this.query, 'customerId', customerId)
      this.$set(this.query, 'prodId', prodId)
      this.dialogVisible = true
      this.getCustomer()
      this.queryListData(this.query)
    },

    // 状态数据
    queryStates() {
      EnumInterface.queryWorkStates().then(res => {
        if (res.success) {
          this.status = EnumToArray(res.data)
        }
      })
    },

    beforeClose() {
      this.dialogVisible = false
    },

    queryModel() {
      queryAll().then(res => {
        if (res.success) {
          this.modelTypes = res.data.content
        }
      })
    },

    // 打开客户选择下拉框事件
    queryCus(e) {
      if (e) {
        this.getCustomer()
      }
    },

    // 请求客户数据
    getCustomer() {
      const params = {
        current: 0,
        size: 9999,
        sort: ['id,desc']
      }
      const cusUrl = '/base/customer'
      initData(cusUrl, params).then(res => {
        if (res.success) {
          this.customers = res.data.content
        }
      })
    },

    // 请求工单数据
    queryListData(query) {
      if (query.blurry === null || query.blurry === '') {
        query.blurry = undefined
      }
      this.customerId ? query.customerId = this.customerId : ''
      const params = { ...query }
      const url = '/erp/pricing/queryHistory'
      //console.log("params",params)
      initData(url, params).then(res => {
        if (res.success) {
          this.dataList = res.data.content
          this.total = res.data.totalElements
        }
      })
    },

    handleCurrentChange(val) {
      if (val !== null) {
        this.selectedRow = { ...val }
      }
    },

    pageChange(val) {
      this.query.current = val
      this.queryListData(this.query)
    }
  }
}
</script>

<style lang="scss" scoped>
.cus_table {
  margin-top: 10px;
}
</style>
