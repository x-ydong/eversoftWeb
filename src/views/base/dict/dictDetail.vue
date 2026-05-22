<template>
  <div>
    <div v-if="!type.value">
      <div class="my-code">点击字典查看详情</div>
    </div>
    <div v-else>
      <!--工具栏-->
      <div class="head-container" style="height: 49px">
        <el-button
          type="primary"
          v-permission="['admin', 'dice:add']"
          class="filter-item"
          size="mini"
          icon="el-icon-plus"
          @click="toAdd"
        >新增</el-button>
        <el-button
          class="filter-item"
          type="primary"
          icon="el-icon-edit"
          size="mini"
          @click="columnConfig"
        >
          编辑列
        </el-button>
        <el-checkbox
          v-model="query.enable"
          @change="enableChange"
        >显示已停用</el-checkbox>
      </div>
      <!-- table -->
      <AdvancedForm
        v-loading="loading"
        :configuration="tableConfiguration"
        :table-data="tableData"
        :pager.sync="pager"
        fun-type="search"
        :status-show-btn="false"
        @tableBtnClick="tableBtnClick"
        @queryTableData="getTableData"
        @switchChange="changeEnabled"
      >
      </AdvancedForm>

      <!--表单组件-->
      <el-dialog
        append-to-body
        :close-on-click-modal="false"
        :before-close="handleCancel"
        :visible="dialogVisable"
        :title="dialogTitle"
        width="500px"
      >
        <el-form
          ref="dictForm"
          :model="form"
          :rules="rules"
          size="small"
          label-width="80px"
        >
          <el-form-item label="字典名称" prop="name">
            <el-input v-model="form.name" style="width: 370px" />
          </el-form-item>
          <el-form-item label="排序" prop="sort">
            <el-input-number
              v-model.number="form.sort"
              :min="0"
              :max="999"
              controls-position="right"
              style="width: 370px"
            />
          </el-form-item>
          <el-form-item
            v-show="dictType === 'UNION_PROCESS'"
            label="关联版数"
            prop="addForme"
          >
            <el-radio v-model="form.addForme" :label="true">是</el-radio>
            <el-radio v-model="form.addForme" :label="false">否</el-radio>
          </el-form-item>
        </el-form>
        <div slot="footer" class="dialog-footer">
          <el-button @click="handleCancel">取消</el-button>
          <el-button
            type="primary"
            :loading="loading"
            @click="handleSubmit"
          >确认</el-button>
        </div>
      </el-dialog>

      <!-- 表格列组件 -->
      <!-- <div class="btn_add">
        <columnEditor :table-column="tableColumn" />
      </div> -->

      <!--表格渲染-->
      <!-- <el-table
        ref="table"
        :data="dictData"
        highlight-current-row
        style="width: 100%"
      >
        <el-table-column label="所属字典类型" width="180px">
          {{ type.label }}
        </el-table-column>
        <template v-for="(item, index) in tableColumn">
          <el-table-column
            v-if="item.display"
            :key="index"
            :prop="item.field"
            :label="item.title"
            :width="item.width"
            :show-overflow-tooltip="true"
            align="center"
          >
            <template slot-scope="scope">
              <span v-if="item.field !== 'time'">{{
                scope.row[scope.column.property]
              }}</span>
            </template>
          </el-table-column>
        </template>
        <el-table-column />
        <el-table-column label="状态">
          <template slot-scope="scope">
            <el-switch
              v-model="scope.row.enabled"
              active-color="#ff4949"
              inactive-color="#13ce66"
              @change="stateAlter(scope.row, scope.row.enabled)"
            />
          </template>
        </el-table-column>
        <el-table-column
          v-permission="['admin', 'dice:edit', 'dice:del']"
          label="操作"
          width="130px"
          align="center"
          fixed="right"
        >
          <template slot-scope="scope">
            <el-button
              v-permission="['admin', 'dice:edit']"
              size="mini"
              type="primary"
              icon="el-icon-edit"
              @click="toEdit(scope.row)"
            />
          </template>
        </el-table-column>
      </el-table> -->
      <!--分页组件-->
      <!-- <el-pagination
        :page-size="100"
        layout="prev, pager, next, jumper"
        :total="all"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      /> -->
    </div>
  </div>
</template>

<script>
import { findConfig, getSelectData } from "@/utils/configuration.js";
import { iframeLocation } from "@/utils/index.js";
import columnEditor from '@/components/ColumnEditor'
import ColumnConfig from "@/components/ColumnConfig";
import { initData } from '@/api/data'
import crudDict from '@/api/base/dict'
import AdvancedForm from "@/components/AdvancedForm";
import { buttonDataPermission } from "@/utils/permission";
import { getToken } from '@/utils/auth';
import request from '@/utils/request';
export default {
  components: { columnEditor, AdvancedForm },
  props: {
    dictType: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      baseUrl:
        process.env.NODE_ENV === 'development'
          ? process.env.VUE_APP_BASE_API
          : window.BASE_URL,
      url: '/base/dict',
      title: '字典',
      fileList: [],
      importLoading: false,
      configuration: [],
      tableConfiguration: [],
      tableOperate: {
        label: "操作",
        fieldName: "",
        inputType: "operate",
        width: 150,
        visible: true,
        buttonData: [
          {
            type: "primary",
            icon: "el-icon-view",
            handleType: "review",
            text: "查看/编辑",
            btnPermissionSingle: "dice:edit",
          },
        ],
      },
      buttonData: [],
      pager: {
        current: 1,
        size: 10,
      },
      loading: true,
      emptyColumn: {
        visible: true,
      },
      tableData: {},
      funType: "search",
      multipleSelection: [],
      configurationArr: [],
      loading: false,
      all: 10,
      form: {
        id: null,
        name: null,
        sort: 0,
        type: null,
        addForme: null
      },
      dialogVisable: false,
      dialogTitle: '',
      query: {
        blurry: '',
        gmtCreate: '',
        sort: ['id,desc'],
        current: 1,
        size: 10,
        type: '',
        enable: false
      },
      permission: {
        add: ['admin', 'dice:add'],
        edit: ['admin', 'dice:edit'],
        del: ['admin', 'dice:del']
      },
      // 0--add ; 1--edit
      state: 0,
      // 表格列数据
      tableColumn: [],
      type: {},
      dictData: [],
      dictId: null,
      rules: {
        name: [{ required: true, message: '请输入字典名称', trigger: 'blur' }]
      }
    }
  },
  created() {
    // this.hanleLayoutData();
  },
  methods: {
    /**
     * doSearch（点击表单搜索按钮）
     */
    doSearch(valid, formData) {
      this.getTableData(this.pager);
    },
    // 获取表格数据
    async getTableData(paper) {
      this.loading = true;
      let params = Object.assign({}, paper, this.query);
      params = this.removeEmptyValues(params);
      const res = await initData(this.url, params);
      this.loading = false;
      if (res.success) {
        this.tableData = res.data;
        this.tableData.content.forEach(item => {
          item.enabled = !item.enabled;
        })

      }
    },
    // 处理空数据
    removeEmptyValues(obj) {
      return Object.entries(obj).reduce((acc, [key, value]) => {
        if (value !== null && value !== undefined && value !== '') {
          acc[key] = value;
        }
        return acc;
      }, {});
    },
    /**
     * 自定义布局数据处理
     */
    hanleLayoutData() {
      // 原始数据
      const mockData2 = findConfig("1820");
      // 处理后数据(select数据+操作项添加)
      const data2 = JSON.parse(JSON.stringify(mockData2));
      data2.layoutDetailsDtos.push(this.tableOperate);
      data2.layoutDetailsDtos.push(this.emptyColumn);
      this.tableConfiguration = data2.layoutDetailsDtos;
      this.configurationArr = [mockData2];
      this.getTableData(this.pager);
      this.$nextTick(() => {
        this.tableConfiguration.forEach(item => {
          if (item.fieldName == 'enabled') {
            item.fixed = 'right';
            item.menu = 'dict';
          }
        })
      })
    },
    handleSizeChange(val) {
      console.log(`每页 ${val} 条`)
    },
    handleCurrentChange(val) {
      console.log(`当前页: ${val}`)
      this.query.current = `${val}`
      this.fetchData()
    },

    handleCancel() {
      this.dialogVisable = false
    },

    handleSubmit() {
      this.$refs['dictForm'].validate((valid) => {
        if (valid) {
          this.state === 0 ? this.addSubmit() : this.editSubmit()
        } else {
          console.log('error submit!!')
          return false
        }
      })
    },

    // 调用执行添加的接口
    addSubmit() {
      this.loading = true
      this.form.type = this.type.value
      crudDict.add(this.form).then((res) => {
        if (res.success) {
          this.doSearch()
          this.dialogVisable = false
          setTimeout(() => {
            this.loading = false
          }, 500)
          this.$refs['dictForm'].resetFields()
        }
      })
    },

    // 调用执行修改的接口
    editSubmit() {
      this.form.enabled = !this.form.enabled;
      console.log(this.form);
      this.loading = true
      crudDict.edit(this.form).then((res) => {
        if (res.success) {
          this.doSearch()
          this.dialogVisable = false
          setTimeout(() => {
            this.loading = false
          }, 500)
          this.$refs['dictForm'].resetFields()
        }
      })
    },

    toAdd() {
      this.dialogVisable = true
      this.dialogTitle = '新增字典'
      this.state = 0
      this.form.name = null
      this.form.sort = 0
      this.form.id = null
    },
    /**
     * tableBtnClick（点击table操作按钮）
     */
    tableBtnClick(row, handleType) {
      console.log(row, handleType);
      switch (handleType) {
        case 'review':
          this.toEdit(row);
          break;
        default:
          break;
      }
    },

    toEdit(row) {
      this.form = row
      this.dialogVisable = true
      this.dialogTitle = '编辑字典'
      this.state = 1
    },
    /**
     * 编辑列/表单
     */
    columnConfig() {
      this.$layer.iframe({
        content: {
          content: ColumnConfig,
          parent: this,
          data: {
            formData: this.configurationArr,
            funType: this.funType
          },
        },
        area: ["1000px", "650px"],
        title: "栏目设置",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(1000, 650),
        maxmin: true, // 开启最大化最小化
        minBtnOnly: true, // 默认false 在  maxmin: true前提下，开启minBtnOnly表示只显示最小化按钮
      });
    },

    toDelete(row) {
      crudDict.del(row.id).then((res) => {
        if (res.success) {
          this.$notify.success('删除成功！')
        }
      })
    },

    // 获取列配置
    getTableColumn() {
      crudDict.tableColumn().then((res) => {
        if (res.success) {
          this.tableColumn = res.data.content.filter((item) => {
            return item.field !== 'type'
          })
        }
      })
    },

    getDictByType(val) {
      this.query.type = val.value
      // 缓存当前所属的字典类型
      this.type = val
      this.hanleLayoutData();
      this.doSearch()
      // this.getTableColumn()
    },

    // fetchData() {
    //   const url = '/base/dict'
    //   initData(url, this.query).then((res) => {
    //     if (res.success) {
    //       this.all = res.data.totalElements * 10
    //       this.dictData = res.data.content
    //     }
    //   })
    // },

    // 改变状态
    changeEnabled(val, index) {
      let flag = ''
      val ? flag = '启用' : flag = '停用'
      this.$confirm(
        '此操作将 "' + flag + ", 是否继续？",
        "提示",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }
      )
      .then(() => {
        if (val) {
          crudDict.getTrueEnabled(this.tableData.content[index].id).then(() => {
            this.showMessage("成功", `${flag}成功`, "success");
            this.doSearch();
          }).catch(err => {
            this.tableData.content[index].enabled = !val
          })
        } else {
          crudDict.getFalseEnabled(this.tableData.content[index].id).then(() => {
            this.showMessage("成功", `${flag}成功`, "success");
            this.doSearch();
          }).catch(err => {
            this.tableData.content[index].enabled = !val
          })
        }
      }).catch(() => {
        this.tableData.content[index].enabled = !val
      })
    },
    showMessage(_title, _message, _type) {
      this.$notify({
        title: _title,
        message: _message,
        type: _type,
      })
    },
    // 显示禁用
    enableChange(val) {
      this.doSearch()
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
::v-deep .el-input-number .el-input__inner {
  text-align: left;
}
.head-container {
  ::v-deep .el-checkbox {
    vertical-align: 5px;
  }
}
.btn_add {
  position: absolute;
  right: -10px;
}
</style>
