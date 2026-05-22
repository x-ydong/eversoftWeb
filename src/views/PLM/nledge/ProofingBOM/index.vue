<template>
  <div class="app-container">
    <!--工具栏-->
    <div class="head-container">
      <eHeader
        :permission="permission"
        :customers="customers"
      />
      <crudOperation :permission="permission" />
    </div>
    <!-- 表格列控制组件 -->
    <columnEditor :table-column="tableColumn" />
    <!--表格渲染-->
    <el-table
      ref="table"
      v-loading="crud.loading"
      :data="crud.data"
      stripe
      style="width: 100%"
      @selection-change="crud.selectionChangeHandler"
    >
      <template v-for="(item, index) in tableColumn">
        <el-table-column
          v-if="item.display"
          :key="index"
          :prop="item.field"
          :label="item.title"
          :width="item.width"
          align="center"
          :fixed="item.field === 'enabled' ? 'right' : false"
          :show-overflow-tooltip="item.field !== 'enabled'"
        />
      </template>
      <!-- 弥补列数的空列 -->
      <el-table-column />
      <!--   编辑与作废   -->
      <el-table-column
        v-permission="['admin', 'archive:edit', 'archive:del']"
        label="操作"
        width="100px"
        align="center"
        fixed="right"
        class="tabl-n"
      >
        <template slot-scope="scope">
          <el-popover trigger="click" style="width: 200px">
            <el-select v-model="file" style="width: 200px" @change="fileChange($event,scope.row)">
              <el-option
                v-for="ele in fileTypeArr"
                :key="ele.value"
                :label="ele.label"
                :value="ele.value"
              />
            </el-select>
            <el-button
              icon="el-icon-view"
              slot="reference"
              size="mini"
              type="success"
              @click="file=''"
            >查看</el-button>
          </el-popover>
        </template>
      </el-table-column>
    </el-table>
    <!--分页组件-->
    <pagination />
  </div>
</template>

<script>
import nledgeApi from '@/api/plm/nledge.js'
import columnEditor from '@/components/ColumnEditor'
import eHeader from './module/header'
import CRUD, { presenter } from '@crud/crud'
import crudOperation from '@crud/CRUD.operation'
import pagination from '@crud/Pagination'
import pinApi from '@/api/plm/pin.js'
import request from '@/utils/request'

export default {
  name: 'ProogingBOM',
  components: {
    columnEditor,
    eHeader,
    crudOperation,
    pagination
  },
  cruds() {
    return CRUD({
      title: '项目单据',
      url: '/plm/bom/queryAllProofing',
      sort: ['id,desc'],
      query: {}
    })
  },
  filters: {
    printaString(arr) {
      return arr.join()
    }
  },
  mixins: [presenter()],
  data() {
    return {
      // 获取的客户信息
      customers: [],
      // 列表头信息
      tableColumn: [],
      permission: {
        add: ['admin', 'archive:add'],
        edit: ['admin', 'archive:edit'],
        del: ['admin', 'archive:del']
      },
      unfold: [],
      rowData: {},
      // 展开状态
      expands: [],
      fileTypeArr: [
        { label: '大版文件', value: 'spell' },
        { label: '大版刀线文件', value: 'dieline' },
        { label: '1-bit-tiff文件', value: 'tiff' },
        { label: 'PPF文件', value: 'ppf' }
      ],
      file: null,
      HYBRID_API: ''
    }
  },
  created() {
    this.getTableColumn()
    this.getCustomer()
    this.getHybridUrl()
    this.crud.optShow = {
      add: false,
      edit: false,
      del: false,
      download: false,
      upload: false,
      reset: true
    }
  },
  methods: {
    // 请求客户数据
    async getCustomer() {
      const res = await nledgeApi.getClients()
      if (res.success) {
        this.customers = res.data.content
      }
    },
    // 获取表格列配置数据
    async getTableColumn() {
      const res = await nledgeApi.tableClo()
      if (res.success) {
        this.tableColumn = res.data.content
      }
    },
    async fileChange(val, row) {
      
      // 走本地开始
      switch (val) {
        case "spell": // 大版文件
          window.open("/mes/pack/greenPack/daban.pdf");
          break;
        case "dieline": // 大版刀线文件
          window.open("/mes/pack/greenPack/daoxian.pdf");
          break;
        case "tiff": // tiff
          openWindowsLink(
            "/mes/pack/greenPack/1-bit-Tiff.tif",
            `${row.id}-${row.code}.tif`
          );
          break;
        case "ppf": // PPF文件
          openWindowsLink(
            "/mes/pack/greenPack/baozhuang.ppf",
            `${row.id}-${row.code}.ppf`
          );
          break;
      }
      return;
      // 走本地结束


      const res = await this.ViewFile(val, row)
      if (val === 'ppf' && !res.message) {
        const blob = new Blob([res], {
          type: 'application/vnd.ms-excel'
        })
        const fileName = `${row.code}_${row.id}.ppf`
        const elink = document.createElement('a')
        elink.download = fileName
        elink.style.display = 'none'
        elink.href = URL.createObjectURL(blob)
        document.body.appendChild(elink)
        elink.click()
        URL.revokeObjectURL(elink.href) // 释放URL 对象
        document.body.removeChild(elink)
      }
      if (res.success) {
        if (val !== 'ppf') {
          window.open(res.data)
        }
      }
    },
    // 获取对接接口
    async getHybridUrl() {
      const res = await pinApi.getHybrid()
      if (res.success) {
        this.HYBRID_API = res.data.content
      }
    },
    // 查看文件对接接口
    ViewFile(type, row) {
      return request({
        url: `${this.HYBRID_API}/hybridapi/ViewFile?code=${row.code}_${row.partId}&gmt_create=${row.gmtCreate}&type=${type}`,
        method: 'get'
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.demo-table-expand > div {
  span {
    display: block;
    width: 80px;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
}
</style>

