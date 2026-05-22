<template>
  <div class="app-container">
    <!--工具栏-->
    <div class="head-container">
      <eHeader
        :permission="permission"
        :printing-arrs="printingArrs"
        :customers="customers"
      >
        <el-popover
          ref="popover"
          placement="bottom"
          width="200"
          trigger="click"
          style="vertical-align: 5px;"
        >
          <el-select
            v-model="machineId"
            clearable
            filterable
            placeholder="请选择印刷设备"
            class="filter-item"
          >
            <el-option
              v-for="item in printingArrs"
              :key="item.key"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
          <el-button
            size="mini"
            type="success"
            style="margin-top:8px;"
            @click="allocationPeople"
            >确认</el-button
          >
          <el-button
            slot="reference"
            size="mini"
            :disabled="!tableCheckedArr.length > 0"
            type="success"
            >任务分配</el-button
          >
        </el-popover>
      </eHeader>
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
      @selection-change="tableCheckChange"
    >
      <el-table-column type="selection" width="55" />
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
        v-permission="['admin', 'model:finish']"
        label="操作"
        width="260px"
        align="center"
        fixed="right"
        class="tabl-n"
      >
        <template slot-scope="scope">
          <el-button
            v-permission="['admin', 'model:finish', 'model:reject']"
            style="margin-left: 0"
            type="success"
            size="mini"
            :disabled="scope.row.mode === 3"
            @click="stateChange(scope.row)"
          >
            {{ scope.row | filState }}
          </el-button>
          <el-popover trigger="click" style="width: 200px">
            <el-select
              v-model="file"
              style="width: 200px"
              @change="fileChange($event, scope.row)"
            >
              <el-option
                v-for="ele in fileTypeArr"
                :key="ele.value"
                :label="ele.label"
                :value="ele.value"
              />
            </el-select>
            <el-button
              slot="reference"
              size="mini"
              type="warning"
              @click="file = ''"
              >文件</el-button
            >
          </el-popover>
          <el-dropdown trigger="click" @command="turn($event, scope.row)">
            <el-button  icon="el-icon-document-remove"
              v-permission="['admin', 'model:reject']"
              :disabled="scope.row.mode != 2"
              class="table_option_btn"
              size="mini"
              plain
              type="danger"
              >驳回
            </el-button>
            <el-dropdown-menu slot="dropdown">
              <el-dropdown-item
                v-for="ele in turnDownArr"
                :key="ele.value"
                :command="ele.value"
              >
                {{ ele.label }}
              </el-dropdown-item>
            </el-dropdown-menu>
          </el-dropdown>
        </template>
      </el-table-column>
    </el-table>
    <!--分页组件-->
    <pagination />
    <template v-if="tailFormFlag">
      <tailForm
        ref="tailForm"
        :tail-form-flag.sync="tailFormFlag"
        :tail-form="tailForm"
        :designers="peopleArr"
      />
    </template>
  </div>
</template>

<script>
import modelApi from "@/api/plm/model.js";
import columnEditor from "@/components/ColumnEditor";
import tailForm from "./module/tailForm.vue";
import eHeader from "./module/header";
import CRUD, { presenter } from "@crud/crud";
import crudOperation from "@crud/CRUD.operation";
import pagination from "@crud/Pagination";
import pinApi from "@/api/plm/pin.js";
import request from "@/utils/request";
import { openWindowsLink } from "@/utils";
export default {
  name: "PlmModel",
  components: {
    columnEditor,
    eHeader,
    crudOperation,
    pagination,
    tailForm
  },
  cruds() {
    return CRUD({
      title: "项目单据",
      url: "/plm/proofing/queryAll",
      sort: ["id,desc"],
      query: {}
    });
  },
  mixins: [presenter()],
  data() {
    return {
      // 获取的客户信息
      customers: [],
      // 列表头信息
      tableColumn: [],
      // 印刷设备信息
      printingArrs: [],
      // 指派印刷设备
      machineId: "",
      // 表格勾选列表
      tableCheckedArr: [],
      // 完成人
      peopleArr: [],
      tailFormFlag: false,
      tailForm: {},
      permission: {
        add: ["admin", "model:list"],
        edit: ["admin", "model:list"],
        del: ["admin", "model:list"]
      },
      /* 驳回 */
      turnDownArr: [
        { label: "驳回到开始", value: "PROOFING" },
        { label: "驳回到设计", value: "DESIGN" },
        { label: "驳回到拼版", value: "PLATE" }
      ],
      // 查看文件下拉框
      fileTypeArr: [
        { label: "大版文件", value: "spell" },
        { label: "大版刀线文件", value: "dieline" },
        { label: "1-bit-tiff文件", value: "tiff" },
        { label: "PPF文件", value: "ppf" }
      ],
      file: null,
      HYBRID_API: ""
    };
  },
  filters: {
    filState(obj) {
      if (obj.mode === 0) {
        return "开始";
      } else if (obj.mode === 1) {
        return "完成";
      } else {
        return "确认";
      }
    }
  },
  created() {
    this.getTableColumn();
    this.getCustomer();
    this.getDesigner();
    this.getPeople();
    this.getHybridUrl();
    this.crud.optShow = {
      add: false,
      edit: false,
      del: false,
      download: false,
      upload: false,
      reset: true
    };
  },
  methods: {
    /* 刷新之后  操作了crud.data的数据 */
    [CRUD.HOOK.afterRefresh](crud, form) {
      this.crud.data.forEach(item => {
        item.formingNameList = item.formingNameList.join();
      });
    },
    // 请求客户数据
    async getCustomer() {
      const res = await modelApi.getClients();
      if (res.success) {
        this.customers = res.data.content;
      }
    },
    // 请求印刷设备数据
    async getDesigner() {
      const res = await modelApi.getDesigner();
      if (res.success) {
        this.printingArrs = res.data.content;
      }
    },
    async getPeople() {
      const res = await modelApi.getAccomplishPeople();
      if (res.success) {
        this.peopleArr = res.data.content;
      }
    },
    /* 表格头checked选中 */
    tableCheckChange(selection) {
      this.tableCheckedArr = selection;
    },
    // 获取表格列配置数据
    async getTableColumn() {
      const res = await modelApi.tableClo();
      if (res.success) {
        // console.log(res)
        this.tableColumn = res.data.content;
      }
    },
    // 开始 完成 确认按钮
    async stateChange(obj) {
      let res = null;
      if (obj.mode === 0) {
        res = await modelApi.begin(obj.id);
        if (res.success) {
          this.crud.refresh();
        }
      } else if (obj.mode === 1) {
        this.tailFormFlag = true;
        res = await modelApi.findById(obj.id);
        if (res.success) {
          this.tailForm = {
            id: obj.id,
            ...res.data.content
          };
        }
      } else {
        res = await modelApi.affirm(obj.id);
        if (res.success) {
          this.crud.refresh();
        }
      }
    },
    /* 表单完成 */
    async accomplish(data) {
      const res = await modelApi.complete(data);
      if (res.success) {
        this.$message({
          message: "完成成功",
          type: "success"
        });
        this.crud.refresh();
        this.tailFormFlag = false;
      }
    },
    /* 驳回 */
    async turn(type, obj) {
      const res = await modelApi.trun(obj.id, type);
      if (res.success) {
        this.crud.refresh();
      }
    },
    /* 任务分配 */
    async allocationPeople() {
      if (this.machineId === "" || this.machineId === null) {
        this.$message({
          message: "请选择指派人",
          type: "warning"
        });
      } else {
        const obj = this.tableCheckedArr.map(item => {
          return item.id;
        });
        const data = { machineId: this.machineId, projectPartIds: obj };
        const res = await modelApi.designTaskAssignment(data);
        if (res.success) {
          this.$message({
            showClose: true,
            message: "分配成功",
            type: "success"
          });
          this.$refs.popover.doClose();
          this.crud.refresh();
        }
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
            `${row.id}${row.code}.tif`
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

      const res = await this.ViewFile(val, row);
      if (val === "ppf" && !res.message) {
        const blob = new Blob([res], {
          type: "application/vnd.ms-excel"
        });
        const fileName = `${row.code}_${row.id}.ppf`;
        const elink = document.createElement("a");
        elink.download = fileName;
        elink.style.display = "none";
        elink.href = URL.createObjectURL(blob);
        document.body.appendChild(elink);
        elink.click();
        URL.revokeObjectURL(elink.href); // 释放URL 对象
        document.body.removeChild(elink);
      }
      if (res.success) {
        if (val !== "ppf") {
          window.open(res.data);
        }
      }
    },
    // 获取对接接口
    async getHybridUrl() {
      const res = await pinApi.getHybrid();
      if (res.success) {
        this.HYBRID_API = res.data.content;
      }
    },
    // 查看文件对接接口
    ViewFile(type, row) {
      return request({
        url: `${this.HYBRID_API}/hybridapi/ViewFile?code=${row.code}_${
          row.id
        }&gmt_create=${row.gmtCreate}&type=${type}`,
        method: "get"
      });
    }
  }
};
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
