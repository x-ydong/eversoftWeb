<template>
  <el-dialog class="die_select" append-to-body :close-on-click-modal="false" :before-close="beforeClose"
    :visible="dialogVisible" width="960px">
    <div>
      <el-select v-model="query.dateType" class="filter-item" placeholder="请选择日期类型" style="width:170px">
        <el-option v-for="item in dateOptions " :key="item.value" :label="item.label" :value="item.value" />
      </el-select>
      <el-date-picker v-model="query.date" type="daterange" range-separator="至" start-placeholder="开始日期"
        end-placeholder="结束日期">
      </el-date-picker>
      <el-input v-model="query.blurry" clearable size="small" placeholder="请输入搜索内容" style="width: 200px;"
        class="filter-item" />
      <el-button size="small" icon="el-icon-search" @click="search">查询</el-button>
    </div>
    <div>
      <el-table ref="multipleTable" :data="tableData" tooltip-effect="dark" style="width: 100%"
        @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55">
        </el-table-column>
        <el-table-column prop="code" label="版锟编号" width="120">
        </el-table-column>
        <el-table-column prop="name" label="版锟名称" width="120">
        </el-table-column>
        <el-table-column prop="size" label="版锟尺寸" show-overflow-tooltip>
        </el-table-column>
        <el-table-column prop="gmtLastUse" label="最后使用时间" show-overflow-tooltip>
        </el-table-column>
        <el-table-column prop="gmtCreate" label="创建时间" show-overflow-tooltip>
        </el-table-column>
        <el-table-column prop="storageArea" label="存放位置" show-overflow-tooltip>
        </el-table-column>
      </el-table>
      <div>
        <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange"
          :page-sizes="[10, 15, 20, 25]" :page-size="10" layout="sizes, prev, pager, next" :total="total">
        </el-pagination>
      </div>
      <div style="text-align: right;">
        <el-button size="small" type="primary" @click="confirm">确 定</el-button>
        <el-button size="small" @click="beforeClose">取 消</el-button>
      </div>
    </div>
  </el-dialog>
</template>

<script>
import { getRollerTableDate } from '@/api/base/roller'
export default {
  data() {
    return {
      pickerOptions: {
        shortcuts: [{
          text: '今天',
          onClick(picker) {
            picker.$emit('pick', new Date());
          }
        }, {
          text: '昨天',
          onClick(picker) {
            const date = new Date();
            date.setTime(date.getTime() - 3600 * 1000 * 24);
            picker.$emit('pick', date);
          }
        }, {
          text: '一周前',
          onClick(picker) {
            const date = new Date();
            date.setTime(date.getTime() - 3600 * 1000 * 24 * 7);
            picker.$emit('pick', date);
          }
        }]
      },
      query: {
        blurry: '',
        // 日期类型标识--0:创建 1：近期
        dateType: 0,
        date: '',
      },
      dieQuery: {
        current: 1,
        size: 10,
        enabled: true
      },
      total: '',
      dateOptions: [
        {
          value: 0,
          label: '按创建日期查询'
        },
        {
          value: 1,
          label: '按近期使用时间查询'
        }
      ],
      dialogVisible: false,
      // 获取的客户信息
      tableData: [],
      // 版辊id集合
      rollerIds: [],
      // 版辊编号集合
      rollerCodes: [],
      selectList: []
    }
  },
  watch: {
    // 监听日期选择
    date(val) {
      this.dateType === 0 ? this.$set(this.query, 'gmtCreate', val) : this.$set(this.query, 'gmtLastUse', val)
    },
    // 监听日期类型
    dateType(val) {
      // 如果以选择日期，改变日期类型
      if (this.date !== '' && this.date !== 'null') {
        // 清除query对象中已存在的字段
        this.query.gmtCreate ? this.$delete(this.query, 'gmtCreate') : this.query.gmtLastUse ? this.$delete(this.query, 'gmtLastUse') : ''
        // 重新添加新的键值对
        val === 0 ? this.$set(this.query, 'gmtCreate', this.date) : this.$set(this.query, 'gmtLastUse', this.date)
      }
    }
  },
  mounted() {
    this.getTableDate(this.dieQuery)
  },
  methods: {

    openDialog() {
      this.dialogVisible = true
      this.rollerIds = []
      this.rollerCodes = []
      this.selectList = [];
      this.getTableDate(this.dieQuery)
    },
    search() {
      this.getTableDate()
    },
    handleCurrentChange(page) {
      this.dieQuery.current = page
      this.getTableDate()
    },
    handleSizeChange(e) {
      this.dieQuery.size = e
      this.getTableDate()
    },
    beforeClose() {
      this.dialogVisible = false;
    },
    handleSelectionChange(e) {
      this.selectList = e
    },
    confirm() {
      let isLike = true
      this.selectList.forEach(item => {
        this.selectList.forEach(_item => {
          if (item.size === _item.size) {
          } else {
            isLike = false
          }
        })
      })
      if (isLike) {
        this.selectList.forEach(item => {
          this.rollerIds.push(item.id)
          console.log('item',item)
          this.rollerCodes.push({
            "code": item.code,
            "gmtCreate": item.gmtCreate,
            "gmtModified":item.gmtModified,
            "id": item.id,
            "imgPath": ""
          })
        })
        this.$parent.getSelectRoll(this.rollerIds, this.rollerCodes, this.selectList[0].size);
        this.dialogVisible = false;
        this.selectList = [];
      } else {
        this.$message.warning('请选择尺寸相同的版辊')
      }

    },
    // network
    async getTableDate() {
      const params = Object.assign({}, this.dieQuery, this.query)
      const res = await getRollerTableDate(params)
      if (res.success) {
        this.tableData = res.data.content
        this.total = res.data.totalElements
      }
    }
  }
}
</script>

<style lang="scss" scoped>
</style>