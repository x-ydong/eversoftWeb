<template>
  <div class="app-container">
    <!--工具栏-->
    <div class="head-container">
      <eHeader
        :permission="permission"
        :plate-arrs="plateArrs"
        :customers="customers"
      >
        <el-popover
          ref="popover"
          placement="bottom"
          width="200"
          trigger="click"
          style="vertical-align: 5px"
        >
          <el-select
            v-model="plateId"
            clearable
            filterable
            placeholder="请选择拼版人"
            class="filter-item"
          >
            <el-option
              v-for="item in plateArrs"
              :key="item.key"
              :label="item.username"
              :value="item.id"
            />
          </el-select>
          <el-button
            size="mini"
            type="success"
            style="margin-top: 8px"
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
        v-permission="['admin', 'pin:finish', 'pin:reject']"
        label="操作"
        width="260px"
        align="center"
        fixed="right"
        class="tabl-n"
      >
        <template slot-scope="scope">
          <el-button
            v-permission="['admin', 'pin:finish']"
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
            <el-button  icon="el-icon-folder-opened"
              slot="reference"
              size="mini"
              type="warning"
              @click="file = ''"
              >文件</el-button
            >
          </el-popover>
          <el-dropdown trigger="click" @command="turn($event, scope.row)">
            <el-button  icon="el-icon-document-remove"
              v-permission="['admin', 'pin:reject']"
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
        :designers="plateArrs"
        :hybridapi="HYBRID_API"
        :prepress-config="prepressConfig"
      />
    </template>
  </div>
</template>

<script>
import { getToken } from "@/utils/auth";
import plmApi from "@/api/plm/index.js";
import axios from "axios";
import pinApi from "@/api/plm/pin.js";
import tailForm from "./module/tailForm.vue";
import columnEditor from "@/components/ColumnEditor";
import eHeader from "./module/header";
import CRUD, { presenter } from "@crud/crud";
import crudOperation from "@crud/CRUD.operation";
import pagination from "@crud/Pagination";
import request from "@/utils/request";
export default {
  name: "PlmPin",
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
      url: "/plm/plate/queryAll",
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
      // 拼版人信息
      plateArrs: [],
      // 指派拼版人
      plateId: "",
      // 勾选列表
      tableCheckedArr: [],
      tailFormFlag: false,
      tailForm: {},
      permission: {
        add: ["admin", "pin:list"],
        edit: ["admin", "pin:list"],
        del: ["admin", "pin:list"]
      },
      /* 驳回 */
      turnDownArr: [
        { label: "驳回到开始", value: "PLATE" },
        { label: "驳回到设计", value: "DESIGN" }
      ],
      fileTypeArr: [
        { label: "预检文件", value: "preflight" },
        { label: "陷印文件", value: "trap" },
        { label: "报告单文件", value: "report" }
      ],
      file: null,
      HYBRID_API: "",
      prepressConfig: [],
      // 选中的印前自动化
      prepressConfigActive: {},
      fileTypeHybrid: ["trap", "preflight", "report", "spell"],
      dto: {
        parameters: {
          JobID: " ", // 同code 单子id拼部件id
          JobName: " ", // 成品名称
          JobDescription: " ", // 成品名称
          order_date: " ", // 单据时间
          Salesman: " ",
          Designer: " ", // 设计人
          CustomerName: " ", // 用户名
          ProductName: " ", // 部件名
          Twidth: " ",
          Theight: " ",
          Date: " ", // 创建日期
          Trapping_Distance: " ", // 设备陷印距离
          MarkName: "包装报告单模板01", // 写死
          Plate_V: " ", // 设备板材尺寸
          Plate_H: " ", // 设备板材尺寸
          Plate_Gripper: " ", // 板材咬口
          Paper_Gripper: " ", // 纸张咬口
          Plate_Marks: " ",
          T_Count: "100",
          H_Count: " ",
          V_Count: " ",
          Resolution: " ",
          Screen_Dots: "CSS",
          RIP_Curve: "10",
          cut_off_line: "181,583",
          on_width: "8",
          on_circumference: "4",
          surface_area_one_packaging: " ",
          number_of_pack: "32",
          gradation: "J2",
          cylinder_layout: " ",
          hal_code: " ",
          reference: " ",
          description_design: " ",
          nr_layout_print: " ",
          customer_no: "30060",
          customer_name: "SIG Combibloc (Suzhou) Co.Ltd.",
          sort_name: "Modification",
          nr_multiple_design: " ",
          multiple_design: "NO",
          opening_type: "OCH",
          v_format_layout: "03/02",
          separations: {
            color1: { index: "1", name: "cyan1" },
            color2: { index: "2", name: "silver" }
          }
        }
      }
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
  computed: {
    headers() {
      return {
        Authorization: getToken(),
        db: sessionStorage.getItem("dbName")
      };
    }
  },
  watch: {
    tailFormFlag() {
      if (!this.tailFormFlag) {
        console.log("关闭");
        this.crud.refresh();
      }
    }
  },
  created() {
    this.getTableColumn();
    this.getDesigner();
    this.getCustomer();
    this.getHybridUrl();
    this.getPrepressConfig();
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
      const res = await pinApi.getClients();
      if (res.success) {
        this.customers = res.data.content;
      }
    },
    // 请求拼版人数据
    async getDesigner() {
      const res = await pinApi.getDesigner();
      if (res.success) {
        this.plateArrs = res.data.content;
      }
    },
    /* 表格头checked选中 */
    tableCheckChange(selection) {
      this.tableCheckedArr = selection;
    },
    // 获取表格列配置数据
    async getTableColumn() {
      const res = await pinApi.tableClo();
      if (res.success) {
        this.tableColumn = res.data.content;
      }
    },
    // 开始 完成 确认按钮
    async stateChange(obj) {
      let res = null;
      if (obj.mode === 0) {
        res = await pinApi.begin(obj.id);
        if (res.success) {
          if (obj.path && obj.prepressAutoId) {
            this.UploadXML(obj);
          }
          this.crud.refresh();
        }
      } else if (obj.mode === 1) {
        this.tailFormFlag = true;
        res = await pinApi.findById(obj.id);
        if (res.success) {
          this.tailForm = res.data.content;
          this.tailForm.id = obj.id;
          this.tailForm.gmtCreate = obj.gmtCreate;
        }
      } else {
        res = await pinApi.affirm(obj.id);
        if (res.success) {
          this.crud.refresh();
        }
      }
    },
    /* 驳回 */
    async turn(type, obj) {
      const res = await pinApi.trun(obj.id, type);
      if (res.success) {
        this.crud.refresh();
      }
    },
    /* 任务分配 */
    async allocationPeople() {
      if (this.plateId === "" || this.plateId === null) {
        this.$message({
          message: "请选择指派人",
          type: "warning"
        });
      } else {
        const obj = this.tableCheckedArr.map(item => {
          return item.id;
        });
        const data = { platerId: this.plateId, projectPartIds: obj };
        const res = await pinApi.designTaskAssignment(data);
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
    // 印前自动化下拉
    async getPrepressConfig() {
      const res = await plmApi.getPrepressConfig();
      if (res.success) {
        this.prepressConfig = res.data.content;
      }
    },
    // 查看文件选择
    async fileChange(val, row) {
      // 走本地开始
      switch (val) {
        case "report": // 报告单文件
          window.open("/mes/pack/greenPack/baogaodan.pdf");
          break;
        case "trap": // 陷印文件
          // window.open("/mes/PLMXeiYin.pdf");
          break;
        case "preflight": // 预检文件
          window.open('/mes/pack/greenPack/yujian.pdf')
          break;
      }
      return
      // 走本地结束

      const res = await this.ViewFile(val, row);
      if (res.success) {
        window.open(res.data);
      }
    },
    // 获取对接接口
    async getHybridUrl() {
      const res = await plmApi.getHybrid();
      if (res.success) {
        this.HYBRID_API = res.data.content;
      }
    },
    // 上传xml
    async UploadXML(obj) {
      this.prepressConfig.forEach(item => {
        if (item.id === obj.prepressAutoId) {
          this.prepressConfigActive = item;
        }
      });
      const data = {
        parameters: {
          JobID: obj.code + "_" + obj.id, // 同code 单子id拼部件id
          JobName: obj.prodName, // 成品名称
          JobDescription: obj.prodName, // 成品名称
          order_date: obj.gmtCreate, // 单据时间
          Salesman: " ",
          Designer: " ", // 设计人
          CustomerName: obj.customerName, // 用户名
          ProductName: obj.prodName, // 成品名称
          Twidth: " ", // null
          Theight: " ", // null
          Date: obj.gmtCreate, // 创建日期
          Trapping_Distance: this.prepressConfigActive.trappingDistance, // 设备陷印距离
          MarkName: this.prepressConfigActive.markName,
          Plate_V: this.prepressConfigActive.platev, // 设备板材尺寸
          Plate_H: this.prepressConfigActive.plateh, // 设备板材尺寸
          Plate_Gripper: this.prepressConfigActive.plateGripper, // 板材咬口
          Paper_Gripper: this.prepressConfigActive.paperGripper, // 纸张咬口
          T_Count: obj.prodNum || 100,
          Resolution: this.prepressConfigActive.resolution,
          Screen_Dots: this.prepressConfigActive.screenDots,
          cut_off_line: this.prepressConfigActive.cutOffLine,
          RIP_Curve: this.prepressConfigActive.ripCurve,
          Plate_Marks: this.prepressConfigActive.plateMarks,
          color_bar: this.prepressConfigActive.colorBar
        }
      };
      Object.assign(this.dto.parameters, data.parameters);
      const res = await this.upXml(this.dto, obj.path);
      // 上传xml成功
      if (res.success) {
        for (let index = 0; index < this.fileTypeHybrid.length; index++) {
          const executeRes = await this.Execute(this.fileTypeHybrid[index]);
          if (!executeRes.success) {
            break;
          } else {
            if (this.fileTypeHybrid[index] === "spell") {
              this.getHybridParam("spell", obj);
            }
          }
        }
      }
    },
    // 获取对接拼版尺寸
    async getHybridParam(type, row) {
      const res = await this.getHybrid(type, row);
      if (res.success) {
        const plateSize = res.width + "*" + res.height;
        this.saveHybridParam(row.id, plateSize, res.spellNum);
      }
    },
    // 存储对接拼版尺寸
    async saveHybridParam(id, plateSize, spellNum) {
      const res = await pinApi.saveHybridParam(id, plateSize, spellNum);
      if (res.success) {
        console.log(res);
      }
    },
    // 生成并上传xml文件接口
    upXml(data, fileUrl) {
      const { Authorization, db } = this.headers;
      return request({
        url: `${this.HYBRID_API}/hybridapi/UploadXML?fileUrl=${fileUrl}&code=${
          data.parameters.JobID
        }&gmt_create=${
          data.parameters.order_date
        }&database=${db}&token=${Authorization}`,
        method: "post",
        data
      });
    },
    // 文件执行接口
    Execute(type) {
      return request({
        url: `${this.HYBRID_API}/hybridapi/Execute?code=${
          this.dto.parameters.JobID
        }&gmt_create=${this.dto.parameters.order_date}&type=${type}`,
        method: "get"
      });
    },
    // 执行对接请求封装
    ViewFile(type, row) {
      return request({
        url: `${this.HYBRID_API}/hybridapi/ViewFile?code=${row.code}_${
          row.id
        }&gmt_create=${row.gmtCreate}&type=${type}`,
        method: "get"
      });
    },
    // 获取对接拼版尺寸
    getHybrid(type, row) {
      return request({
        url: `${this.HYBRID_API}/hybridapi/GetSpellNumber?code=${row.code}_${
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
