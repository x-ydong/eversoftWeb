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
      <Client
        v-if="Clients"
        :customers="customers"
        :follow-man="followman"
        :customer-type="cusTypes"
        :counter-man="counterMan"
        :link-man="linkMan"
        :customer-lv-array="customerLvArray"
      />

      <!--表单渲染-->
      <Supplier
        v-if="!Clients"
        :suppliers="suppliers"
        :supplier-type="supTypes"
        :counter-man="counterMan"
        :link-man="linkMan"
      />
      <!-- table -->
      <AdvancedTable
        :configuration="config.tableConfiguration"
        :tableData="tableData"
        @queryTableData="getTableData"
        :tableHeight="550"
        :minHeight="550"
        @selection_change="selectionChange"
        ref="tabelRef"
        rowKey="resourceDetailsId"
        funType="search"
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
import Client from "@/views/base/customer/module/form";
import Supplier from "@/views/base/supplier/module/form";
import { add } from "@/api/base/supplier";
import crudCustomer from "@/api/base/customer";
import CRUD, { presenter } from "@crud/crud";
import AdvancedTable from "@/components/AdvancedTable";
import bus from "@/utils/bus";
import * as invoiceApi from "@/api/bill/invoice.js";
import { findConfig, getSelectData } from "@/utils/configuration.js";
import { clearDuplication } from "@/utils/index.js";
export default {
  name: "ChooseClientSupplier",
  components: {
    AdvancedForm,
    Client,
    Supplier,
    AdvancedTable,
  },
  cruds() {
    return CRUD({
      title: "客户",
      url: "base/customer",
      sort: ["id,desc"],
      crudMethod: { ...crudCustomer },
      query: {
        enabled: 1,
      },
    });
  },
  mixins: [presenter()],
  props: {
    funcType: {
      type: String,
      default: "client",
    },
    //本弹窗的id
    layerid: {
      type: String,
      default: "",
    },
    invoiceResource: {
      type: String,
      default: "",
    },
    accountCheckType: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      Clients: false,
      // 获取的供应商信息
      suppliers: [],
      // 供应商类型
      supTypes: [],
      tableData: { content: [], totalElements: 0 },
      config: {
        formConfiguration: [],
        tableConfiguration: [],
        buttonData: [],
      },
      selectData: [],
      formData: {},
      configurationArr: [],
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
    // 获取供应商类型
    getSupplierType() {
      crudSupplier.getSupplierType().then((res) => {
        if (res.success) {
          this.supTypes = res.data.content;
        }
      });
    },
    // 请求供应商数据
    getSupplier(query) {
      const supUrl = "/base/supplier";
      initData(supUrl, query).then((res) => {
        if (res.success) {
          this.suppliers = res.data.content;
        }
      });
    },
    // 获取联系人
    getLinkMan(id) {
      crudCustomer.queryLinkById(id).then((res) => {
        if (res.success) {
          this.linkMan = res.data.content.map((element) => {
            // 每个联系人对象增加一个编辑标识，用于子组件中判断当前显示为span or input
            this.$set(element, "isEdit", false);
            return element;
          });
        }
      });
    },

    // 获取业务员
    getCounterman() {
      crudCustomer.getCounterman().then((res) => {
        if (res.success) {
          this.counterMan = res.data.content;
        }
      });
    },
    // 获取跟单员
    getFollowman() {
      crudCustomer.getFollowman().then((res) => {
        if (res.success) {
          this.followman = res.data.content;
        }
      });
    },

    // 获取客户类型
    getCustomerType() {
      crudCustomer.getCustomerType().then((res) => {
        if (res.success) {
          this.cusTypes = res.data.content;
        }
      });
    },

    // 请求客户数据
    getCustomer(query) {
      const cusUrl = "/base/customer";
      initData(cusUrl, query).then((res) => {
        if (res.success) {
          this.customers = res.data.content;
        }
      });
    },

    // 获取表格列配置数据
    getTableColumn() {
      crudCustomer.tableColumn().then((res) => {
        if (res.success) {
          this.tableColumn = res.data.content;
        }
      });
    },

    // 获取客户等级字典
    getCustomerLvDict() {
      crudCustomer.getCustomerLvDict().then((res) => {
        if (res.success) {
          this.customerLvArray = res.data.content;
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
      console.log(this.invoiceResource);
      //原始数据
      // let mockData = findConfig("405");
      // let mockData2 = findConfig("406");
      let mockData;
      let mockData2;
      // if (this.invoiceResource === "物流单") {
      //   mockData = findConfig("407");
      //   mockData2 = findConfig("408");
      // } else {
        mockData = findConfig("412");
        mockData2 = findConfig("406");
      // }
      //处理后数据(select数据+操作项添加)
      let data1 = JSON.parse(JSON.stringify(mockData));
      let data2 = JSON.parse(JSON.stringify(mockData2));

      this.config.formConfiguration = data1.layoutDetailsDtos;
      this.config.tableConfiguration = data2.layoutDetailsDtos;
      getSelectData(data1.layoutDetailsDtos);
      getSelectData(data2.layoutDetailsDtos);
      this.configurationArr = [mockData, mockData2];
      this.getTableData({});
    },
    /**
     * tableBtnClick（点击table操作按钮）
     */
    tableBtnClick(row, handleType) {
      // console.log(row, handleType);
    },
    /**
     * doSearch（点击表单搜索按钮）
     */
    doSearch(valid, formData) {
      this.formData = formData;
      this.getTableData({});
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
          invoiceResource: this.invoiceResource == '出库单' ? '销售出库单' : this.invoiceResource,
          accountCheckType: this.accountCheckType,
        },
        query
      );
      invoiceApi.invoiceResourceVo(params).then((res) => {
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
