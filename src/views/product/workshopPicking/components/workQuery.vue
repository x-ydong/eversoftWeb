<template>
  <div v-loading="loading" class="app-container">
    <div>
      <el-form :inline="true" :model="formData">
        <el-form-item>
          <el-select v-model="states" multiple placeholder="状态">
            <el-option
              v-for="item in state"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-input
            v-model="formData.blurry"
            placeholder="输入你要搜索的内容"
          />
        </el-form-item>
        <el-form-item>
          <el-button
            type="primary"
            icon="el-icon-search"
            @click="getTableData"
          >搜索</el-button>
        </el-form-item>
      </el-form>
    </div>
    <div class="dynamicForm">
      <AdvancedForm
        :configuration="tableConfiguration"
        :table-data="tableData"
        :pager.sync="pager"
        :table-height="550"
        min-height="550"
        @queryTableData="getTableData"
        @selection_change="selectionChange"
      >
        <!-- 选择checkbox根据需要添加 -->
        <template slot="selection">
          <el-table-column type="selection" width="55"/>
        </template>
      </AdvancedForm>
    </div>
    <span class="dialog-footer">
      <el-button
        size="mini"
        @click="() => this.$layer.close(layerid)"
      >取 消</el-button>
      <el-button
        type="primary"
        size="mini"
        @click="ChooseConfirm"
      >确 定</el-button>
    </span>
  </div>
</template>

<script>
import AdvancedForm from '@/components/AdvancedForm'
import { findConfig } from '@/utils/configuration.js'
import { workQuery } from '@/api/production/work'
import bus from '@/utils/bus'
// import bus from "@/utils/bus"
export default {
  components: {
    AdvancedForm
  },
  props: {
    // 本弹窗的id
    layerid: {
      type: String,
      default: ''
    },
    index: {
      type: Number,
      default: 0
    }
  },
  data() {
    return {
      loading: false,
      id: '',
      state: [
        {
          value: 'SUBMITTED',
          label: '提交'
        },
        {
          value: 'FINISHED',
          label: '完成'
        }
      ],
      states: [],
      formData: { blurry: '' },
      tableConfiguration: [],
      emptyColumn: {
        visible: true
      },
      tableData: {
        content: []
      },
      pager: {
        current: 1,
        size: 10
      },
      that: this,
      configurationArr: [],
      buttonData: [],
      selectData: []
    }
  },
  created() {
    this.hanleLayoutData()
  },
  destroyed() {},
  mounted() {},
  methods: {
    /**
     * selectionChange
     */
    selectionChange(val) {
      this.selectData = val
    },
    /**
     * tableBtnClick（点击table操作按钮）
     */
    tableBtnClick(row, handleType) {},
    /**
     * 获取table数据
     */
    getTableData(pager) {
      this.loading = true
      const params = Object.assign({}, pager, this.formData, {
        states: this.states
      })
      // console.log("params",params)
      workQuery(params)
        .then((res) => {
          if (res.success) {
            this.tableData.content = res.data.content
            this.loading = false
          }
        })
        .catch(() => {})
    },
    /**
     * 自定义布局数据处理
     */
    hanleLayoutData() {
      // 获取查询表格配置数据
      const tableConfig = findConfig('901')
      // 处理后数据(select数据+操作项添加)
      const tableConfigCopy = JSON.parse(JSON.stringify(tableConfig))
      tableConfigCopy.layoutDetailsDtos.push(this.emptyColumn)
      this.tableConfiguration = tableConfigCopy.layoutDetailsDtos
      this.getTableData(this.pager)
    },
    ChooseConfirm() {
      // 判断是否选中
      if (this.selectData.length == 0) {
        this.$message.warning('未选中数据!')
      } else if (this.selectData.length > 1) {
        this.$message.warning('只能选中一条数据!')
      } else {
        bus.$emit('selectWorkData', this.selectData[0], this.index)
        this.$layer.close(this.layerid)
      }
    }
  }
}
</script>
<style lang="scss" scoped>
.buttons {
  display: flex;
  justify-content: flex-start;
}
.dialog-footer {
  float: right;
}
</style>
