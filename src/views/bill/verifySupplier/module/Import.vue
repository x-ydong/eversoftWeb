<template>
  <div class="app-container">
    <div class="dynamicForm">
      <!-- form -->
      <AdvancedForm
        @doSearch="doSearch"
        :configuration="config.formConfiguration"
        :deliveryButtonData="config.buttonData"
        :configurationArr="configurationArr"
        funType="search"
      />
      <div class="buttons">
        <el-button
          style="margin: 5px 5px 5px 0"
          v-for="(item, index) in buttonList"
          :key="index"
          :type="item.col"
          size="mini"
          :icon="item.icon"
          @click="handleClick(item.type)"
          >{{ item.text }}</el-button
        >
      </div>
      <!-- table -->
      <AdvancedTable
        funType="search"
        @tableBtnClick="tableBtnClick"
        :configuration="config.tableConfiguration"
        :tableData="tableData"
        @queryTableData="getTableData"
        :tableHeight="550"
        :minHeight="550"
        @selection_change="selectionChange"
        ref="tabelRef"
        rowKey="resourceDetailsId"
        :pager.sync="pager"
      >
        <!-- 选择checkbox根据需要添加 -->
        <template slot="selection">
          <u-table-column
            type="selection"
            width="55"
            :reserve-selection="true"
          />
        </template>
      </AdvancedTable>
    </div>
    <span class="dialog-footer">
      <el-button @click="() => this.$layer.close(layerid)">取 消</el-button>
      <el-button type="primary" @click="ChooseConfirm">确 定</el-button>
    </span>
  </div>
</template>

<script>
import AdvancedForm from "@/components/AdvancedForm";
import { add } from "@/api/base/supplier";
import crudCustomer from "@/api/base/customer";
import AdvancedTable from "@/components/AdvancedTable";
import bus from "@/utils/bus";
import * as verifyApi from "@/api/verify/verify";
import { findConfig, getSelectData } from "@/utils/configuration.js";
import { clearDuplication } from "@/utils/index.js";
export default {
  name: "ChooseClientSupplier",
  components: {
    AdvancedForm,
    AdvancedTable,
  },
  props: {
    //本弹窗的id
    layerid: {
      type: String,
      default: "",
    },
    type: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      tableData: { content: [], totalElements: 0 },
      config: {
        formConfiguration: [],
        tableConfiguration: [],
        buttonData: [],
      },
      selectData: [],
      formData: {},
      configurationArr: [],
      tableOperate: {
        label: "操作",
        fieldName: "",
        inputType: "operate",
        width: 150,
        visible: true,
        buttonData: [
          {
            type: "danger",
            icon: "el-icon-circle-close",
            handleType: "over",
            text: "终止",
          },
        ],
      },
      // 自定义按钮
      buttonList: [
        {
          col: "primary",
          icon: "el-icon-download",
          type: "download",
          text: "导出",
        },
      ],
      pager: {
        current: 1,
        size: 10,
      },
    };
  },
  created() {
    this.hanleLayoutData();
    bus.$on("updateTableData", this.updateTableData);
    bus.$on("refresh", this.hanleLayoutData);
  },
  mounted() {},
  watch: {},
  methods: {
    // 获取表格列配置数据
    getTableColumn() {
      crudCustomer.tableColumn().then((res) => {
        if (res.success) {
          this.tableColumn = res.data.content;
        }
      });
    },
    /**
     * selectionChange
     */
    selectionChange(val) {
      this.selectData = val;
    },
    /**
     * tableBtnClick（点击table操作按钮）
     */
    tableBtnClick(row, handleType) {
      console.log("111");
      // 查看
      if (handleType == "over") {
        this.handleOver(row);
        return;
      }
    },
    // 终止数据
    handleOver(row) {
      this.$confirm(`确认终止该条数据?`, "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          let params = {
            resourceType: row.resourceType,
            resourceDetailsId: row.resourceDetailsId,
          };
          verifyApi.overTask(params).then((res) => {
            this.$message.success("终止成功!");
            this.doSearch(true, this.formData);
          });
        })
        .catch(() => {});
    },
    /**
     * 获取table数据
     */
    getTableData(pager) {
      let params = Object.assign({}, pager, this.formData);
      this.gettableData(params);
    },
    /**
     * 自定义布局数据处理
     */
    hanleLayoutData() {
      //原始数据
      // let mockData = findConfig("405");
      // let mockData2 = findConfig("406");
      let mockData;
      let mockData2;
      mockData = findConfig("1175");
      mockData2 = findConfig("1176");
      // 供应商导入表单特异化处理
      mockData2.layoutDetailsDtos.forEach((item) => {
        if (
          item.fieldName == "partName" ||
          item.fieldName == "processName" ||
          item.fieldName == "outNumber"
        ) {
          item.visible = false;
        }
        if (item.fieldName == "materialName") {
          item.label = "物料名称";
        }
        if (item.fieldName == "number") {
          item.label = "数量";
        }
        if (item.fieldName == "inOutDate") {
          item.label = "出入库时间";
        }
      });
      //处理后数据(select数据+操作项添加)
      let data1 = JSON.parse(JSON.stringify(mockData));
      let data2 = JSON.parse(JSON.stringify(mockData2));

      // 保存未处理的layout便于导出使用
      this.tableHeader = JSON.parse(JSON.stringify(data2.layoutDetailsDtos));
      this.config.formConfiguration = data1.layoutDetailsDtos;
      this.config.tableConfiguration = data2.layoutDetailsDtos;
      console.log(
        "this.config.tableConfiguration",
        this.config.tableConfiguration
      );
      this.config.tableConfiguration.push(this.tableOperate);
      getSelectData(data1.layoutDetailsDtos, { contactType: "供应商" });
      getSelectData(data2.layoutDetailsDtos);
      // 来源类型处理
      this.config.formConfiguration.forEach((item) => {
        if (item.fieldName == "resourceType") {
          let data = [
            {
              enableLocation: false,
              key: "采购单",
              label: "采购入库单",
              name: null,
              value: "采购单",
            },
            {
              enableLocation: false,
              key: "采退单",
              label: "采购退货单",
              name: null,
              value: "采退单",
            },
          ];
          this.$set(item, "dataSource", data);
          this.$set(item, "dataSourceCopy", data);
        }
      });
      this.configurationArr = [mockData, mockData2];
      this.getTableData({});
    },
    /**
     * doSearch（点击表单搜索按钮）
     */
    doSearch(valid, formData) {
      this.formData = formData;
      this.getTableData(this.pager);
    },
    /**
     * 选择确定
     */
    ChooseConfirm() {
      //支持单选
      if (this.selectData.length == 0) {
        this.$message.warning("未选中数据!");
      } else {
        this.$layer.close(this.layerid);
        console.log(this.selectData, "this.selectData");
        bus.$emit(
          "selectOrderData2",
          clearDuplication(this.selectData, "resourceDetailsId")
        );
      }
    },
    // handleAdd() {
    //   if (this.funcType == "client") {
    //     //添加客户
    //     this.$layer.iframe({
    //       content: {
    //         content: Client,
    //         parent: this,
    //         data: {}
    //       },
    //       area: ["500px", "650px"],
    //       title: "新增客户",
    //       shade: true,
    //       shadeClose: false
    //     });
    //   } else {
    //     //添加供应商
    //     this.$layer.iframe({
    //       content: {
    //         content: Supplier,
    //         parent: this,
    //         data: {}
    //       },
    //       area: ["500px", "650px"],
    //       title: "新增客户",
    //       shade: true,
    //       shadeClose: false
    //     });
    //   }
    // },
    //更新table数据
    updateTableData() {
      this.getTableData();
    },

    // 获取订单明细数据
    gettableData(query) {
      let params = Object.assign(
        {},
        {
          current: 1,
          size: 10,
          type: this.type,
        },
        query
      );
      verifyApi.invoiceResourceVo(params).then((res) => {
        if (res.success) {
          this.tableData = res.data;
          this.$nextTick(() => {
            setTimeout(() => {
              if (this.tableData.content.length) {
                this.tableData.content.forEach((item) => {
                  if (
                    this.selectData.find(
                      (it) => it.resourceDetailsId === item.resourceDetailsId
                    )
                  ) {
                    this.$refs[
                      "tabelRef"
                    ].$children[0].$children[0].$children[0].toggleRowSelection(
                      [{ row: item, selected: true }]
                    );
                  }
                });
              }
            }, 0);
          });
        }
      });
    },
    //判断选取的数据是否符合条件
    doesSelectValid(arr = []) {
      let valid = true;
      if (arr.length > 1) {
        arr.map((item, index) => {
          arr.map((item_2, index_2) => {
            if (index_2 != index) {
              if (item.saleOrderId == item_2.saleOrderId) {
                valid = false;
                return;
              }
            }
          });
        });
      }
      return valid;
    },
    // 点击导出
    handleClick(val) {
      if (val == "download") {
        this.handleDownload();
      }
    },
    handleDownload() {
      // 设置Excel表格的表头内容
      let tableHeader = [];
      // 跟表格表头对应的绑定的prop 属性值
      let filterVal = [];
      this.tableHeader.forEach((item) => {
        tableHeader.push(item.label);
        filterVal.push(item.fieldName);
      });
      console.log("表头", tableHeader, "\n", "prop值", filterVal);
      if (this.selectData.length === 0) {
        this.$message({
          message: "请至少选择一条需要导出的数据",
          type: "warning",
        });
        return;
      }
      this.$msgbox
        .confirm("该操作将导出选中的数据，是否继续", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        })
        .then(() => {
          //导出
          require.ensure([], () => {
            //注意这个Export2Excel路径
            const { export_json_to_excel } = require("@/utils/Export2Excel");
            // // 设置Excel表格的表头内容
            // let tableHeader = [];
            // // 跟表格表头对应的绑定的prop 属性值
            // let filterVal = [];
            // this.selectList为选中的要导出的数据，用filterTableData方法先处理一下数据格式(要进行深度拷贝，以免过滤的时候，影响页面上展示的数据)，再存到list
            let list = this.filterTableData(
              JSON.parse(JSON.stringify(this.selectData))
            );
            let data = this.formatJson(filterVal, list);
            //最后一个是导出表格的名字
            export_json_to_excel(tableHeader, data, "供应商对账单据");
          });
        })
        .catch(() => {});
    },
    formatJson(filterVal, Data) {
      return Data.map((v) => filterVal.map((j) => v[j]));
    },
    //导出数据前对数据处理，变为想要的格式。
    filterTableData(data) {
      data.forEach((item) => {
        item.country
          ? (item.province =
              item.province +
              "-" +
              item.city +
              "-" +
              item.area +
              "-" +
              item.country)
          : (item.province = item.province + "-" + item.city + "-" + item.area);
        item.isdel ? (item.isdel = "已开启") : "已关闭";
      });
      return data;
    },
  },
};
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
