<template>
  <div class="app-container">
    <!-- 字典类型表 -->
    <el-radio-group v-model="activeName" style="margin-bottom:18px;" type="card">
      <el-radio-button v-for="(item,index) in tabsData" :key="index" :label="item.label" :name="item.label" />
    </el-radio-group>
    <div style="margin-bottom:18px;">
      <el-autocomplete
        v-model="state1"
        class="inline-input"
        :fetch-suggestions="querySearch"
        placeholder="请输入内容"
        clearable
        @select="handleSelect"
      />
    </div>
    <el-row :gutter="10">
      <el-col
        :xs="10"
        :sm="10"
        :md="6"
        :lg="6"
        :xl="6"
        style="margin-bottom: 10px"
      >
        <el-card class="box-card">
          <!-- 模糊查询 -->
          <!-- <el-autocomplete
            v-model="state1"
            class="inline-input"
            :fetch-suggestions="querySearch"
            placeholder="请输入内容"
            clearable
            @select="handleSelect"
          /> -->
          <!--表格渲染-->
          <el-table
            ref="table"
            :data="tableData"
            highlight-current-row
            style="width: 100%;"
            height="750px"
            @row-click="checkDetail"
          >
            <el-table-column
              :show-overflow-tooltip="true"
              prop="label"
              label="类型"
              align="center"
            >
              <template slot-scope="scope">
                <span style="cursor: pointer;">{{ scope.row.label }}</span>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
      <!-- 字典详情列表 -->
      <el-col :xs="38" :sm="38" :md="18" :lg="18" :xl="18">
        <el-card class="box-card">
          <div slot="header" class="clearfix">
            <span>字典详情</span>
          </div>
          <dictDetail
            ref="dictDetail"
            :dict-type="dictType"
          />
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import { initData } from '@/api/data'
import dictDetail from './dictDetail'
import Obj from '../../product/work/module/methods/stepInfo'
export default {
  name: 'Dict',
  components: { dictDetail },
  data() {
    return {
      restaurants: [],
      state1: '',
      rules: {
        name: [{ required: true, message: '请输入名称', trigger: 'blur' }]
      },
      permission: {
        add: ['admin', 'dict:add'],
        edit: ['admin', 'dict:edit'],
        del: ['admin', 'dict:del']
      },
      // 字典类型
      dictTypeList: [],
      dictType: '',
      // 一级分类 根据分类区分字典类型
      classifyType: {},
      // tab选中
      activeName: '基础字典',
      tabsData: [],
      // 表格数据
      tableData: []
    }
  },
  watch: {
    // 每次改变选中 把表格数据替换成对应的
    activeName(val) {
      this.tabsData.some(item => {
        if (item.label === val) {
          this.tableData = item.data
          return true
        }
      })
    }
  },
  mounted() {
    this.getType()
  },
  methods: {
    handleSelect(row) {
      console.log(row)
      this.tabsData.some(item => {
        item.data.some((el, elIndex) => {
          if (row.address === el.value) {
            this.activeName = item.label
            this.dictType = row.address
            this.$refs.table.setCurrentRow(item.data[elIndex])
            return true
          }
        })
      })
      const r = JSON.parse(JSON.stringify(row))
      r.value = r.address
      this.$refs.dictDetail.getDictByType(r)
    },
    querySearch(queryString, cb) {
      var restaurants = this.restaurants
      var results = queryString ? restaurants.filter(this.createFilter(queryString)) : restaurants
      // 调用 callback 返回建议列表的数据
      cb(results)
    },
    createFilter(queryString) {
      return (restaurant) => {
        return (restaurant.value.toLowerCase().indexOf(queryString.toLowerCase()) === 0)
      }
    },
    checkDetail(row, event, column) {
      this.dictType = row.value
      this.$refs.dictDetail.getDictByType(row)
    },
    // 获取数据字典类型
    getDictType() {
      const url = '/base/enum/type'
      initData(url).then(res => {
        if (res.success) {
          const e = res.data
          const list = []
          // 拆分枚举，拼接成数组
          for (const key in e) {
            const obj = {}
            obj.value = key
            obj.label = e[key]
            list.push(obj)
          }
          this.dictTypeList = list
          this.restaurants = JSON.parse(JSON.stringify(list))
          this.restaurants.forEach(el => {
            el.address = el.value
            el.value = el.label
          })
          Object.keys(this.classifyType).forEach(key => {
            const ele = { label: key, data: [] }
            this.classifyType[key].forEach((item) => {
              list.forEach(listItem => {
                if (item === listItem.value) {
                  ele.data.push(listItem)
                }
              })
            })
            this.tabsData.push(ele)
          })
          this.tableData = this.tabsData[0].data
        }
      })
    },
    // 获取字典一级分类
    getType() {
      const url = '/base/dict/getDictByType'
      initData(url).then(res => {
        this.classifyType = res.data.content
        this.getDictType()
      })
    }
  }
}
</script>

<style scoped></style>
