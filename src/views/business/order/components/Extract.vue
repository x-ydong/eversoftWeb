<template>
  <div class="app-container">
    <div class="dynamicForm">
      <!-- form -->
      <AdvancedForm
        ref="searchForm_upper"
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
      <AdvancedForm
        :configuration="config.tableConfiguration"
        :tableData="tableData"
        @queryTableData="getTableData"
        @selection_change="selectionChange"
        @row-dblclick="handleRowDblClick"
        v-loading="loading"
        funType="search"
      >
        <!-- 选择checkbox根据需要添加 -->
        <template slot="selection">
          <el-table-column type="selection" width="55"/>
        </template>
      </AdvancedForm>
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
import bus from "@/utils/bus";
import { tableData, htableData } from "@/api/order";
import {
  findConfig,
  getSelectData,
  formatDatetime,
} from "@/utils/configuration.js";
export default {
  name: "ChooseClientSupplier",
  components: {
    AdvancedForm,
    Client,
    Supplier,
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
      loading: true,
    };
  },
  created() {
    this.hanleLayoutData();
    bus.$on("updateTableData", this.updateTableData);
  },
  mounted() {
    if (this.customerId) {
      let upperData = this.$refs["searchForm_upper"].returnFormData();
      upperData.customerId = this.customerId;
      this.$refs["searchForm_upper"].copyFromData(upperData);
    }
  },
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
      //原始数据
      let mockData = findConfig("335");
      let mockData2 = findConfig("336");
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
     * 双击行处理
     */
    handleRowDblClick(row, column, event) {
      // 将双击的行作为选中数据
      let selectedData = [row];
      selectedData[0].cusOrderDate = formatDatetime(new Date());
      bus.$emit("selectHistroyData", selectedData);
      this.$layer.close(this.layerid);
    },
    /**
     * 选择确定
     */
    ChooseConfirm() {
      //支持单选
      if (this.selectData.length == 0) {
        this.$message.warning("未选中数据!");
        return false;
      }
      let cusid = this.selectData[0].customerId;
      for (let i in this.selectData) {
        if (i > 0 && this.selectData[i].customerId !== cusid) {
          this.$message.warning("请选中相同客户的数据!");
          return false;
        }
        this.selectData[i].cusOrderDate = formatDatetime(new Date());
      }
      bus.$emit("selectHistroyData", this.selectData);
      this.$layer.close(this.layerid);
    },
    handleAdd() {
      if (this.funcType == "client") {
        //添加客户
        this.crud.url = "base/customer";
        this.crud.crudMethod.add = crudCustomer.add;
        this.crud.title = "客户";
        this.Clients = true;
        this.crud.toAdd();
      } else {
        //添加供应商
        this.crud.url = "base/supplier";
        this.crud.crudMethod.add = add;
        this.crud.title = "供应商";
        this.Clients = false;
        this.crud.toAdd();
      }
    },
    //更新table数据
    updateTableData() {
      this.getTableData();
    },

    // 获取订单历史数据
    gettableData(query) {
      let params = Object.assign(
        {
          current: 1,
          size: 10,
        },
        query
      );
      htableData(params)
        .then((res) => {
          if (res.success) {
            this.tableData = res.data;
          }
        })
        .catch(() => {})
        .finally(() => {
          this.loading = false;
        });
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
