<template>
  <div class="app-container">
    <!--工具栏-->
    <div class="head-container">
      <eHeader
        :permission="permission"
        :workGroupOptions="workGroupOptions"
        :machineOptions="machineOptions"
      />
      <crudOperation :permission="permission">
        <template slot="left">
          <el-button
            v-permission="permission.add"
            class="filter-item"
            size="mini"
            type="primary"
            icon="el-icon-plus"
            @click="addInvoicesShow = true"
          >
            新增
          </el-button>
          <el-button
            class="filter-item"
            size="mini"
            type="primary"
            @click="pieceProjectShow = true"
          >
            计件项目维护
          </el-button>
        </template>
      </crudOperation>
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
    >
      <template v-for="(item, index) in tableColumn">
        <el-table-column
          v-if="item.display"
          :key="index"
          :prop="item.field"
          :label="item.title"
          :width="item.width"
          align="center"
        />
      </template>
      <!-- 弥补列数的空列 -->
      <el-table-column />
      <!--   编辑与作废   -->
      <el-table-column
        v-permission="['admin', 'pieceWage:add']"
        label="操作"
        width="200px"
        align="center"
        fixed="right"
        class="tabl-n"
      >
        <template slot-scope="scope">
          <udOperation
            del-txt="作废"
            :data="scope.row"
            :permission="permission"
            :showDel="true"
            :showEdit="false"
            :disabled-dle="
              scope.row.state !== 'SAVED'
            "
          >
            <el-button
              style="margin-left: 0"
              type="primary"
              size="mini"
              icon="el-icon-view"
              @click="edid(scope.row)"
            >
              查看
            </el-button>
          </udOperation>
        </template>
      </el-table-column>
    </el-table>
    <!--分页组件-->
    <pagination />
    <!-- 新增工资单筛选 -->
    <el-dialog
      title="新增工资单筛选"
      :visible.sync="addInvoicesShow"
      width="490px"
      :close-on-click-modal="false"
      :center="true"
      top="22vh"
      class="addInvoicesForm"
      @close="addInvoicesDiaClose"
    >
      <el-form
        label-width="90px"
        ref="addInvoicesForm"
        :rules="addInvoicesFormRules"
        :model="addInvoicesForm"
        class="demo-form-inline"
      >
        <el-form-item prop="time" label="完工时间">
          <date-range-picker
            style="width:350px"
            v-model="addInvoicesForm.time"
            type="datetimerange"
            class="date-item"
          />
        </el-form-item>
        <el-form-item label="工艺类别">
          <treeselect
            style="width:350px"
            ref="typesel"
            v-model="addInvoicesForm.processTypeId"
            :options="workGroupOptions"
            @select="getOperatorByMachType"
            placeholder="选择工艺类别"
          />
        </el-form-item>
        <el-form-item label="操作员">
          <el-select
            style="width:350px"
            filterable
            :filter-method="filterableFun"
            v-model="addInvoicesForm.userId"
            clearable
            placeholder="请选择"
          >
            <el-option
              v-for="item in userOptionsFilters"
              :key="item.id"
              :label="item.username"
              :value="item.id"
            >
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="工艺名称">
          <el-select
            style="width:350px"
            filterable
            v-model="addInvoicesForm.processId"
            clearable
            placeholder="请选择"
          >
            <el-option
              v-for="item in groupTypeOptions"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            >
            </el-option>
          </el-select>
        </el-form-item>
        <!-- <el-form-item label="生产主设备">
          <el-select
            style="width:350px"
            filterable
            v-model="addInvoicesForm.parentMachId"
            clearable
            @change="parentMachIdChange"
            placeholder="请选择"
          >
            <el-option
              v-for="item in parentProcessMachineOptions"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            >
            </el-option>
          </el-select>
        </el-form-item> -->
        <el-form-item label="生产设备">
          <el-select
            style="width:350px"
            filterable
            v-model="addInvoicesForm.machId"
            clearable
            placeholder="请选择"
          >
            <el-option
              v-for="item in processMachineOptions"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            >
            </el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="addInvoicesDiaClose">关闭</el-button>
        <el-button
          type="primary"
          :loading="addInvoicesSubmitLoading"
          @click="addInvoicesSubmit"
          >确 定</el-button
        >
      </span>
    </el-dialog>
    <pieceProject
      :pieceProjectShow.sync="pieceProjectShow"
      :workGroupOptions="workGroupOptions"
    />
  </div>
</template>

<script>
 import pinyin from "pinyin-match";
import pieceProject from "./module/pieceProject";
import pieceWage from "@/api/staffAndSalary/pieceWage.js";
import { getOperatorByMachType } from "@/api/base/machine.js";
import columnEditor from "@/components/ColumnEditor";
import eHeader from "./module/header";
import formMain from "./module/form";
import CRUD, { presenter } from "@crud/crud";
import crudOperation from "@crud/CRUD.operation";
import udOperation from '@crud/UD.operation'
import pagination from "@crud/Pagination";
import DateRangePicker from "@/components/DateRangePicker";
import { defaultWindowSize, iframeLocation } from "@/utils/index.js";
import Treeselect from '@riophae/vue-treeselect'
import '@riophae/vue-treeselect/dist/vue-treeselect.css'
import moment from "moment"
export default {
  name: "PieceWage",
  components: {
    columnEditor,
    eHeader,
    formMain,
    crudOperation,
    udOperation,
    pagination,
    DateRangePicker,
    pieceProject,
    Treeselect
  },
  cruds() {
    const date = [moment().startOf('month').format('YYYY-MM-DD HH:mm:ss'),moment().format("YYYY-MM-DD HH:mm:ss")]
    return CRUD({
      title: "计件工资管理",
      url: "/mes/salary/querySalary",
      sort: ["id,desc"],
      crudMethod: { ...pieceWage },
      query: {
        startDate:date[0],
        endDate:date[1],
        date
      }
    });
  },
  mixins: [presenter()],
  watch: {
    "addInvoicesForm.time"(val) {
      if (val) {
        this.addInvoicesForm.beginDate = val[0];
        this.addInvoicesForm.endDate = val[1];
      } else {
        this.addInvoicesForm.beginDate = null;
        this.addInvoicesForm.endDate = null;
      }
    },
    "addInvoicesForm.processTypeId"(val){
      this.queryProcessByGrouptype(val,true)
    }
  },
  data() {
    return {
      // 列表头信息
      tableColumn: [],
      permission: {
        add: ["admin", "pieceWage:add"],
        edit: ["admin", "pieceWage:add"],
        del: ["admin", "pieceWage:add"]
      },
      //新增工资单查询显示
      addInvoicesShow: false,
      //新增工资单查询参数
      addInvoicesForm: {
        time: [],
        beginDate: null,
        userId: '',
        endDate: null,
        machId: null,
        processId: null,
        processTypeId: null,
        parentMachId: null
      },
      addInvoicesFormRules: {
        time: [{ required: true, message: "请选择完工时间", trigger: "change" }]
      },
      /* 没选主设备时  主设备和子设备数据一致 选了主设备 下面设置只查主设备下的子设备 */
      //主设备下拉框
      parentProcessMachineOptions:[],
      //新增工资单设备下拉框  根据选中工艺查询
      processMachineOptions: [],
      //新增工资单确定按钮加载动画
      addInvoicesSubmitLoading: false,
      // 工艺类别下拉框
      workGroupOptions: [],
      // 工艺类别下的工艺类型下拉框
      groupTypeOptions: [],
      //操作人数据全部
      allUserOptions: [],
      //操作人数据筛选
      userOptionsFilters:[],
      //主页面筛选设备下拉框
      machineOptions: [],
      //计件项目隐
      pieceProjectShow: false
    };
  },
  created() {
    this.crud.optShow = {
      add: false,
      edit: false,
      del: false,
      download: false,
      upload: false,
      reset: true
    };
    this.getTableColumn();
    this.getWorkGroup();
    this.getMachineQueryAll();
  },
  methods: {
    // 获取表格列配置数据
    async getTableColumn() {
      const res = await pieceWage.getTableColumn();
      if (res.success) {
        this.tableColumn = res.data.content;
      }
    },
    async getOperatorByMachType(node){
      if(node){
        const res = await getOperatorByMachType(node.groupType)
        if(res.success){
          this.allUserOptions = res.data.content
          this.userOptionsFilters = res.data.content
        }
      }
    },
    // 查看编辑
    async edid(row) {
      this.openAddDialog(null, row.id);
    },
    // 新增工资单筛选关闭重置筛选条件
    addInvoicesDiaClose() {
      this.addInvoicesShow = false;
      this.addInvoicesSubmitLoading = false;
      (this.addInvoicesForm = {
        time: [],
        beginDate: null,
        endDate: null,
        machId: null,
        processId: null,
        processTypeId: null
      }),
        this.$nextTick(() => {
          this.$refs.addInvoicesForm.clearValidate();
        });
    },
    // 新增工资单筛选确定
    addInvoicesSubmit() {
      this.$refs.addInvoicesForm.validate(async valid => {
        if (valid) {
          this.addInvoicesSubmitLoading = true;
          const res = await pieceWage.addInvoicesSubmit(this.addInvoicesForm);
          if (res.success) {
            if (res.data.content.salaryRecordDtoList.length > 0) {
              this.openAddDialog(res.data.content);
              this.addInvoicesDiaClose();
            } else {
              this.$message("该时间段没有记录");
            }
            this.addInvoicesSubmitLoading = false;
          } else {
            this.addInvoicesSubmitLoading = false;
          }
        }
      });
    },
    // 打开工资单
    async openAddDialog(formData = {}, id = null) {
      this.$layer.iframe({
        content: {
          content: formMain, // 传递的组件对象
          parent: this, // 当前的vue对象
          data: {
            formData,
            id,
            workGroupOptions: this.workGroupOptions
          }
        },
        area: defaultWindowSize(),
        shade: true,
        shadeClose: false,
        offset: iframeLocation(),
        maxmin: true,
        resize: true,
        title: "新增工资单",
        cancel: () => {
          this.crud.refresh();
        }
      });
    },
    //工艺类别下拉框
    async getWorkGroup() {
      const res = await pieceWage.getProcessTypeTree();
      if (res.success) {
        this.workGroupOptions = res.data.content
      }
    },
    //工艺类别改变
    async queryProcessByGrouptype(id,isProcessTypeIdChange = false) {
      //只有工艺类别改变触发时清除
      if(isProcessTypeIdChange){
        this.addInvoicesForm.processId = null;
        this.addInvoicesForm.parentMachId = null;
      }
      this.addInvoicesForm.machId = null
      this.groupTypeOptions = [];
      this.parentProcessMachineOptions = []
      this.processMachineOptions = [];
      if (id == '' || id == null || id == undefined) {
        //没有工艺  设备就是所有设备  复制一下
        this.parentProcessMachineOptions = this.machineOptions;
        this.processMachineOptions = this.machineOptions;
        return;
      }
      const res = await pieceWage.getProcessTypeDetails(id);
      if (res.success) {
        this.groupTypeOptions = res.data.content;
      }
      /*根据工艺id查设备 */
      const res2 = await pieceWage.getMachByProcessTypeId(id)
      if (res2.success) {
        this.parentProcessMachineOptions = res2.data.content;
        this.processMachineOptions = res2.data.content;
      }
    },
    //生产设备下拉框
    async getMachineQueryAll() {
      const res = await pieceWage.getMachine();
      if (res.success) {
        this.machineOptions = res.data.content;
        this.parentProcessMachineOptions = res.data.content;
        this.processMachineOptions = res.data.content;
      }
    },
    //生产主设备改变
    async parentMachIdChange(val){
      if(val){
        this.addInvoicesForm.machId = null
        const res = await pieceWage.getSubMach(val)
        if(res.success){
          this.processMachineOptions = res.data.content
        }
      }else{
        this.queryProcessByGrouptype(this.addInvoicesForm.processTypeId)
      }
    },
    //操作人过滤
    filterableFun(val){
      if (val) {
        const result = this.allUserOptions.reduce((X, item) => {
          //  对过滤字段（item.label）
          const A = pinyin.match(item.username, val);
          if (A) {
            X.push(item);
          }
          return X;
        }, []);
        this.userOptionsFilters = result;
      } else {
        this.userOptionsFilters = this.allUserOptions;
      }
    }
  }
};
</script>

<style lang="scss" scoped>
.addInvoicesForm ::v-deep .el-dialog__body {
  padding-bottom: 0;
}
</style>
