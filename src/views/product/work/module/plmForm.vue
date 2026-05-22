<template>
  <div class="app-container">
    <!-- 标题 -->
    <div class="title">PLM任务列表</div>
    <!--工具栏-->
    <div class="head-container">
      <div v-if="searchToggle">
        <el-select
          v-model="query.selectByDeliver"
          clearable
          placeholder="创建时间"
          class="filter-item"
        >
          <el-option
            v-for="item in options.time"
            :key="item.value"
            :label="item.label"
            :value="item.value"
            @visible-change="$forceUpdate()"
          />
        </el-select>
        <date-range-picker v-model="query.gmtCreate" class="date-item" />
        <el-button size="mini" type="success" icon="el-icon-search" class="filter-item">搜索</el-button>
        <el-button size="mini" type="success" icon="el-icon-refresh" class="filter-item">重置</el-button>
      </div>

      <el-button
        slot="left"
        v-permission="['admin', 'out:add']"
        :disabled="enabled"
        type="primary"
        size="mini"
      >开单</el-button>
      <div style="display:inline-block;float:right">
        <el-button
          size="mini"
          plain
          type="info"
          icon="el-icon-search"
          style="margin-right:-5px"
        />
        <el-button size="mini" icon="el-icon-refresh" />
      </div>
    </div>

    <!--表格渲染-->
    <el-table
      ref="table"
      :data="list"
      row-key="id"
      :header-cell-style="{ textAlign: 'center' }"
      :cell-style="{ textAlign: 'center' }"
    >
      <el-table-column type="selection" width="55" />
      <el-table-column
        label="项目编号"
        show-overflow-tooltip
        prop="code"
      />
      <el-table-column
        label="单据类型"
        show-overflow-tooltip
        prop="type"
      />
      <el-table-column
        label="客户名称"
        show-overflow-tooltip
        prop="customerName"
      />
      <el-table-column label="成品名称" show-overflow-tooltip prop="prodName" />
      <el-table-column label="成品尺寸" show-overflow-tooltip prop="prodSpec" />
      <el-table-column label="部件" show-overflow-tooltip prop="part" />
      <el-table-column label="数量" show-overflow-tooltip prop="number" />
      <el-table-column label="联拼数" show-overflow-tooltip prop="spellNum" />
      <el-table-column label="印色" show-overflow-tooltip prop="printColor" />

      <el-table-column
        label="开料尺寸"
        show-overflow-tooltip
        prop="materialSpec"
      />
      <el-table-column
        label="工艺"
        show-overflow-tooltip
        prop="process"
      />
      <el-table-column
        label="生成时间"
        show-overflow-tooltip
        prop="mtCreate"
      />
      <el-table-column
        label="拼版人"
        show-overflow-tooltip
        prop="person"
      />
      <el-table-column
        v-permission="['admin', 'out:delete']"
        label="操作"
        width="130px"
        align="center"
        fixed="right"
      >
        <template slot-scope="scope">
          <el-button type="danger" size="mini" icon="el-icon-delete">作废</el-button>
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页 -->

  </div>
</template>

<script>

import DateRangePicker from '@/components/DateRangePicker'

export default {
  name: 'TaskList',
  components: {
    DateRangePicker
  },

  data() {
    return {
      query: {},
      list: [
        {
          code: 'w5458972165',
          type: '商务',
          customerName: '点阵科技',
          prodName: '易印书刊',
          prodSpec: '100*100',
          part: '封面',
          number: 100,
          spellNum: 4,
          printColor: 'C,M,Y,K',
          materialSpec: '18*12',
          process: '骑马钉',
          mtCreate: '2021-5-21 12:00:00',
          person: 'Aslane'

        },
        {
          code: 'w5458972166',
          type: '商务',
          customerName: '点阵科技',
          prodName: '易印书刊',
          prodSpec: '100*100',
          part: '内页',
          number: 100,
          spellNum: 4,
          printColor: 'C,M,Y,K',
          materialSpec: '18*12',
          process: '骑马钉',
          mtCreate: '2021-5-22 12:00:00',
          person: 'Aslane'

        },
        {
          code: 'w5458972167',
          type: '商务',
          customerName: '点阵科技',
          prodName: '易印书刊',
          prodSpec: '100*100',
          part: '扉页',
          number: 100,
          spellNum: 4,
          printColor: 'C,M,Y,K',
          materialSpec: '18*12',
          process: '骑马钉',
          mtCreate: '2021-5-23 12:00:00',
          person: 'Aslane'

        },
        {
          code: 'w5458972168',
          type: '商务',
          customerName: '点阵科技',
          prodName: '易印书刊',
          prodSpec: '100*100',
          part: '封面',
          number: 100,
          spellNum: 4,
          printColor: 'C,M,Y,K',
          materialSpec: '18*12',
          process: '骑马钉',
          mtCreate: '2021-5-24 12:00:00',
          person: 'Aslane'

        }
      ],
      tableColumn: [],
      // 允许点击开单
      enabled: true,
      // 显隐开单
      showCreateNew: false,
      permission: {
        add: ['admin', 'out:add'],
        edit: ['admin', 'out:edit'],
        del: ['admin', 'out:delete'],
        finish: ['admin', 'out:finish']
      },
      // 下拉选项
      options: {
        // 工艺选项
        process: [],
        // 时间选项
        time: [
          {
            label: '创建时间',
            value: false
          },
          {
            label: '交货时间',
            value: true
          }
        ]
      },
      searchToggle: true
    }
  },

  methods: {

  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
::v-deep .comp .comp_btn {
  top: -43px;
}

.createnew-dialog {
  ::v-deep .el-dialog__header {
    padding: 0;
    padding-top: 10px;
  }
  ::v-deep .el-dialog__headerbtn {
    top: 22px;
    right: 26px;
  }
  ::v-deep .el-dialog__body {
    padding: 5px 15px;
  }
}

::v-deep .filter-item.el-cascader {
  padding-top: 3px;
}
.app-container {
  .title {
    font-size: 16px;
    font-weight: bold;
    padding-bottom: 10px;
  }
}
 ::v-deep .el-table__header {
  .cell {
    min-width: 40px;
    word-break: keep-all;
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
  }
}
</style>
