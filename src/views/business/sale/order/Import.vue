<template>
  <div class="app-container">
    <div class="dynamicForm">
      <!-- form -->
      <AdvancedForm
        :configuration="config.formConfiguration"
        :delivery-button-data="config.buttonData"
        :configuration-arr="configurationArr"
        fun-type="search"
        @doSearch="doSearch"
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
        :table-data="tableData"
        @queryTableData="getTableData"
        @selection_change="selectionChange"
        rowKey="workId"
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
import AdvancedTable from "@/components/AdvancedTable";
import Client from "@/views/base/customer/module/form";
import Supplier from "@/views/base/supplier/module/form";
import { add } from "@/api/base/supplier";
import crudCustomer from "@/api/base/customer";
import CRUD, { presenter } from "@crud/crud";
import bus from "@/utils/bus";
import * as orderApi from "@/api/sale/order.js";
import { findConfig, getSelectData } from "@/utils/configuration.js";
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
      // query: {
      //   enabled: 1
      // }
    });
  },
  mixins: [presenter()],
  props: {
    funcType: {
      type: String,
      default: "client",
    },
    // 本弹窗的id
    layerid: {
      type: String,
      default: "",
    },
    customerId: {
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
  watch: {},
  created() {
    this.hanleLayoutData();
    bus.$on("updateTableData", this.updateTableData);
    bus.$on("refresh", this.hanleLayoutData);
  },
  mounted() {},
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
      let params;
      if (this.customerId) {
        params = Object.assign({}, pager, this.formData, {
          customerId: this.customerId,
        });
      } else {
        params = Object.assign({}, pager, this.formData);
      }
      this.gettableData(params);
    },
    /**
     * 自定义布局数据处理
     */
    hanleLayoutData() {
      // 原始数据
      const mockData = findConfig("11");
      const mockData2 = findConfig("12");
      // 处理后数据(select数据+操作项添加)
      const data1 = JSON.parse(JSON.stringify(mockData));
      const data2 = JSON.parse(JSON.stringify(mockData2));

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
      console.log(row, handleType);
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
      // 支持单选
      if (this.selectData.length == 0) {
        this.$message.warning("未选中数据!");
      } else {
        const cid = this.selectData[0].customerId;
        for (let i = 0; i < this.selectData.length; i++) {
          if (cid !== this.selectData[i].customerId) {
            this.$message.warning("选中的相关单位必须一致!");
            return;
          }
        }

        bus.$emit("selectOrderData", this.selectData);
        this.$layer.close(this.layerid);
      }
    },
    handleAdd() {
      if (this.funcType == "client") {
        // 添加客户
        this.crud.url = "base/customer";
        this.crud.crudMethod.add = crudCustomer.add;
        this.crud.title = "客户";
        this.Clients = true;
        this.crud.toAdd();
      } else {
        // 添加供应商
        this.crud.url = "base/supplier";
        this.crud.crudMethod.add = add;
        this.crud.title = "供应商";
        this.Clients = false;
        this.crud.toAdd();
      }
    },
    // 更新table数据
    updateTableData() {
      this.getTableData();
    },

    // 获取订单明细数据
    gettableData(query) {
      const params = Object.assign(
        {},
        {
          current: 1,
          size: 10,
        },
        query
      );
      orderApi.saleOrderDetailsVo(params).then((res) => {
        if (res.success) {
          this.tableData = res.data;
        }
      });
    },
    // 判断选取的数据是否符合条件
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
