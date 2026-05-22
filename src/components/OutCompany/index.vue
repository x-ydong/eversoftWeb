<template>
  <div class="app-container">
    <!--工具栏-->
    <div class="head-container">
      <div>
        <el-select
          v-model="query.outsourcerTypeId"
          clearable
          placeholder="类型"
          class="filter-item"
          @change="crud.toQuery"
        >
          <el-option
            v-for="item in options.types"
            :key="item.id"
            :label="item.name"
            :value="item.id"
            @visible-change="$forceUpdate()"
          />
        </el-select>
        <!-- 搜索 -->
        <el-input
          v-model="query.blurry"
          clearable
          size="small"
          placeholder="请输入相关信息"
          style="width: 200px;"
          class="filter-item"
          @keyup.enter.native="crud.toQuery"
        />
        <rrOperation />
        <el-button
          class="filter-item"
          size="mini"
          type="primary"
          icon="el-icon-plus"
          @click="addCustomer()"
          >新增</el-button
        >
      </div>
    </div>

    <!--表格渲染-->
    <el-table
      ref="table"
      v-loading="crud.loading"
      lazy
      :data="crud.data"
      row-key="id"
      :header-cell-style="{ textAlign: 'center' }"
      :cell-style="{ textAlign: 'center' }"
    >
      <el-table-column
        label="外协单位名称"
        show-overflow-tooltip
        prop="name"
      />

      <el-table-column label="联系人" show-overflow-tooltip prop="linkman" />
      <el-table-column
        label="联系电话"
        show-overflow-tooltip
        prop="tel"
      />
      <el-table-column
        v-permission="['admin']"
        label="选择"
        width="100px"
        align="center"
        fixed="right"
      >
        <template slot-scope="scope">
          <el-button type="info" size="mini" plain @click="change(scope)">选择</el-button>
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页 -->
    <pagination />
    <!--表单渲染-->
    <eForm :outsourcers="outsourcers" :outsourcer-type="cusTypes" :counter-man="counterMan"  :link-man="linkMan"/>
  </div>
</template>

<script>
import CRUD, { presenter, header, crud } from '@crud/crud'
import rrOperation from '@crud/RR.operation'
import pagination from '@crud/Pagination'
import { getOutsourcerType } from '@/api/base/outsourcer.js'
import eForm from '@/views/base/outsourcer/module/form.vue'
import crudOutsourcer from '@/api/base/outsourcer'
import { initData } from '@/api/data'
import bus from "@/utils/bus";
export default {
  name: 'OutCompany',
  components: {
    eForm,
    rrOperation,
    pagination
  },
  cruds() {
    return CRUD({
      title: '客户',
      url: '/base/outsourcer',
      sort: ['id,desc'],
      crudMethod: { ...crudOutsourcer },
      params: {
        enabled: true
      }
    })
  },
  mixins: [presenter(), header(), crud()],
  props:{
    layerid: {
      type: String,
      default: "",
    }
  },
  data() {
    return {
      permission: {
        add: ['admin'],
        edit: [''],
        del: ['admin']
      },
      options: {
        types: []
      },
      // 获取的外协单位信息
      outsourcers: [],
      // 外协单位类型
      cusTypes: [],
      // 业务员
      counterMan: [],
      // 联系人
      linkMan: [],
    }
  },
  created() {
    this.crud.optShow = {
      add: false,
      edit: false,
      del: false,
      download: false,
      upload: false,
      reset: false
    }
  },
  mounted() {
    this.getOutsourcerType()
  },
  methods: {
    // 获取联系人
    getLinkMan(id) {
      crudOutsourcer.queryLinkById(id).then(res => {
        if (res.success) {
          this.linkMan = res.data.content.map(element => {
            // 每个联系人对象增加一个编辑标识，用于子组件中判断当前显示为span or input
            this.$set(element, 'isEdit', false)
            return element
          })
        }
      })
    },
    // 获取业务员
    getCounterman() {
      crudOutsourcer.getCounterman().then(res => {
        if (res.success) {
          this.counterMan = res.data.content
        }
      })
    },
    // 获取外协单位类型
    getfromOutsourcerType() {
      crudOutsourcer.getOutsourcerType().then(res => {
        if (res.success) {
          this.cusTypes = res.data.content
        }
      })
    },
    // 请求外协单位数据
    getOutsourcer(query) {
      const osUrl = '/base/outsourcer'
      initData(osUrl, query).then(res => {
        if (res.success) {
          this.outsourcers = res.data.content
        }
      })
    },
    addCustomer(){
      this.getLinkMan()
      this.getCounterman()
      this.getfromOutsourcerType()
      this.getOutsourcer()
      this.crud.toAdd()
    },
    // 数据变化
    change({ row }) {
      this.$emit('change', row)
      bus.$emit('companySelect', row)
      if(this.layerid){
        this.$layer.close(this.layerid);
      }
    },
    // 获取单位类型
    async getOutsourcerType() {
      const res = await getOutsourcerType()
      if (res.success) {
        this.options.types = res.data.content
      }
    }
  }
}
</script>

