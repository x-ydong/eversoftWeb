<template>
  <div class="app-container">
    <div class="dynamicForm">
      <!-- form -->
      <AdvancedForm
        @doSearch="doSearch"
        :configuration="config.formConfiguration"
        :deliveryButtonData="config.buttonData"
        @add="handleAdd"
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
        :customer="customer"
      :trade-array="tradeArray"
        :customer-region-array="customerRegionArray"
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
        :status-show-btn="true"
        @tableBtnClick="tableBtnClick"
        @queryTableData="getTableData"
        @selection_change="selectionChange"
      >
      </AdvancedForm>
    </div>
    <!--<span class="dialog-footer">
      <el-button @click="() => this.$layer.close(layerid)">取 消</el-button>
      <el-button type="primary" @click="ChooseConfirm">确 定</el-button>
    </span>-->
  </div>
</template>

<script>
import Client from "@/views/base/customer/module/form";
import crudSupplier from "@/api/base/supplier";
import { add } from "@/api/base/supplier";
import CRUD, { presenter } from "@crud/crud";
import AdvancedForm from "@/components/AdvancedForm";
import Supplier from "@/views/base/supplier/module/form";
import bus from "@/utils/bus";
import { initData } from "@/api/data";
import crudCustomer from "@/api/base/customer";
export default {
  name: "ChooseClientSupplier",
  components: {
    AdvancedForm,
    Client,
    // Client,
    Supplier
  },
  cruds() {
    const enabled = this.propsData.enabled;
    return CRUD({
      title: "客户",
      url: "base/customer",
      sort: ["id,desc"],
      crudMethod: { ...crudCustomer },
      query: {
        enabled,
      }
    });
  },
  mixins: [presenter()],
  props: {
    funcType: {
      type: String,
      default: "client"
    },
    //本弹窗的id
    layerid: {
      type: String,
      default: ""
    },
    //本弹窗的id
    enabled: {
      type: Number,
      default: null
    }
  },
  data() {
    return {
      Clients: false,
      // 获取的供应商信息
      suppliers: [],
      // 供应商类型
      supTypes: [],
      // 获取的客户信息
      customers: [],
      // 客户类型
      cusTypes: [],
      // 业务员
      counterMan: [],
      customer:[],
      customerRegionArray:[],
      tradeArray:[],
      // 跟单员
      followman: [],
      // 联系人
      linkMan: [],
      tableColumn: [],
      customerLvArray: [],
      tableData: { content: [], totalElements: 0 },
      mockData: {
        businessType: null,
        id: "",
        isEdit: null,
        name: "表单",
        layoutDetailsDtos: [
          {
            dataSource: "acl/combo/salesman",
            fieldName: "blurry",
            gmtCreate: "2021-04-12 17:22:02",
            gmtModified: "2021-04-12 17:22:02",
            id: "001001001",
            inputType: "input",
            label: "内容",
            layoutId: "1",
            layoutType: "form",
            readonly: false,
            sort: 10,
            userId: "1",
            validateRules: [],
            visible: true,
            width: 8
          },
          // {
          //   dataSource: "",
          //   fieldName: "shortName",
          //   gmtCreate: "2021-04-12 17:22:02",
          //   gmtModified: "2021-04-12 17:22:02",
          //   id: "001001002",
          //   inputType: "input",
          //   label: "请输入客户简称",
          //   layoutId: "1",
          //   layoutType: "form",
          //   readonly: false,
          //   sort: 10,
          //   userId: "1",
          //   validateRules: [],
          //   visible: true,
          //   width: 8
          // }
        ]
      },
      mockData2: {
        businessType: null,
        id: "",
        isEdit: null,
        name: "表格",
        layoutDetailsDtos: [
          {
            dataSource: "",
            fieldName: "name",
            gmtCreate: "2021-04-13 16:08:02",
            gmtModified: "2021-04-13 16:08:02",
            id: "101001001",
            inputType: "text",
            label: "客户名称",
            layoutId: "101",
            layoutType: "table",
            readonly: true,
            sort: 10,
            userId: "1",
            validateRules: "",
            visible: true,
            width: 200
          },
          {
            dataSource: "",
            fieldName: "linkman",
            gmtCreate: "2021-04-13 16:08:02",
            gmtModified: "2021-04-13 16:08:02",
            id: "101001001",
            inputType: "text",
            label: "联系人",
            layoutId: "101",
            layoutType: "table",
            readonly: true,
            sort: 10,
            userId: "1",
            validateRules: "",
            visible: true,
            width: 200
          },
          {
            dataSource: "",
            fieldName: "tel",
            gmtCreate: "2021-04-13 16:08:02",
            gmtModified: "2021-04-13 16:08:02",
            id: "101001001",
            inputType: "text",
            label: "联系电话",
            layoutId: "101",
            layoutType: "table",
            readonly: true,
            sort: 10,
            userId: "1",
            validateRules: "",
            visible: true,
            width: 200
          },
          {
            dataSource: "",
            fieldName: "shortName",
            gmtCreate: "2021-04-13 16:08:02",
            gmtModified: "2021-04-13 16:08:02",
            id: "101001001",
            inputType: "text",
            label: "客户简称",
            layoutId: "101",
            layoutType: "table",
            readonly: true,
            sort: 10,
            userId: "1",
            validateRules: "",
            visible: true,
            width: 200
          }
        ]
      },
      config: {
        formConfiguration: [],
        tableConfiguration: [],
        buttonData: [
          {
            type: "success",
            icon: "search",
            handleType: "search",
            text: "搜索"
          },
          {
            type: "primary",
            icon: "add",
            handleType: "add",
            text: "新增"
          }
        ]
      },
      tableOperate: {
        label: "操作",
        fieldName: "",
        inputType: "operate",
        width: 90,
        visible: true,
        buttonData: [
          {
            type: "",
            icon: "",
            status: ["SAVED", "REVIEWED", "DELETED", "SUBMITTED"],
            handleType: "choose",
            text: "选择"
          }
        ]
      },
      selectData: [],
      formData: {},
      emptyColumn: {
        visible: true
      }
    };
  },
  created() {
    this.getTableColumn();
    this.hanleLayoutData();
    bus.$on("updateTableData", this.updateTableData);
  },
  mounted() {},
  watch: {
    funcType: {
      handler(newV) {
        if (newV == "client") {
          //拿client配置数据
        } else {
          //拿supplier配置数据
        }
      },
      immediate: true
    }
  },
  methods: {
    /**
     * tableBtnClick（点击table操作按钮）
     */
    tableBtnClick(row, handleType) {
      switch (handleType) {
        case "choose":
          bus.$emit("selectData", [row]);
          this.$layer.close(this.layerid);
          break;
      }
    },
    // 获取供应商类型
    getSupplierType() {
      crudSupplier.getSupplierType().then(res => {
        if (res.success) {
          this.supTypes = res.data.content;
        }
      });
    },
    // 请求供应商数据
    getSupplier(query) {
      const supUrl = "/base/supplier";
      initData(supUrl, query).then(res => {
        if (res.success) {
          this.suppliers = res.data.content;
        }
      });
    },
    // 获取联系人
    getLinkMan(id) {
      crudCustomer.queryLinkById(id).then(res => {
        if (res.success) {
          this.linkMan = res.data.content.map(element => {
            // 每个联系人对象增加一个编辑标识，用于子组件中判断当前显示为span or input
            this.$set(element, "isEdit", false);
            return element;
          });
        }
      });
    },

    // 获取客户区域
    getCustomerRegion() {
      crudCustomer.getCustomerRegion().then(res => {
        if (res.success) {
          this.customerRegionArray = res.data.content
        }
      })
    },

    // 获取客户所属行业
    getTrade() {
      crudCustomer.getTrade().then(res => {
        if (res.success) {
          this.tradeArray = res.data.content
        }
      })
    },

    // 客户来源
    getCustomerSource() {
      crudCustomer.getCustomerSource().then(res => {
        if (res.success) {
          this.customer = res.data.content
        }
      })
    },


    // 获取业务员
    getCounterman() {
      crudCustomer.getCounterman().then(res => {
        if (res.success) {
          this.counterMan = res.data.content;
        }
      });
    },
    // 获取跟单员
    getFollowman() {
      crudCustomer.getFollowman().then(res => {
        if (res.success) {
          this.followman = res.data.content;
        }
      });
    },

    // 获取客户类型
    getCustomerType() {
      crudCustomer.getCustomerType().then(res => {
        if (res.success) {
          this.cusTypes = res.data.content;
        }
      });
    },

    // 请求客户数据
    getCustomer(query) {
      const cusUrl = "/base/customer";
      initData(cusUrl, query).then(res => {
        if (res.success) {
          this.customers = res.data.content;
        }
      });
    },

    // 获取表格列配置数据
    getTableColumn() {
      crudCustomer.tableColumn().then(res => {
        if (res.success) {
          this.tableColumn = res.data.content;
        }
      });
    },

    // 获取客户等级字典
    getCustomerLvDict() {
      crudCustomer.getCustomerLvDict().then(res => {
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
      // { enabled: 1 },
      let enabledObj = {};
      if (this.enabled !== null && this.enabled !== undefined) {
        enabledObj = { enabled: this.enabled };
      } else if (this.funcType === "client") {
        // 默认只显示启用的客户
        enabledObj = { enabled: 1 };
      }
      let params = Object.assign(enabledObj, pager, this.formData);
      if (this.funcType == "client") {
        //拿client配置数据
        this.getCustomer(params);
      } else {
        //拿supplier配置数据
        this.getSupplier(params);
      }
    },
    /**
     * 自定义布局数据处理
     */
    hanleLayoutData() {
      //原始数据
      // let mockData = findConfig("1")
      // let mockData2 = findConfig("2")
      //处理后数据(select数据+操作项添加)
      // let data1 = JSON.parse(JSON.stringify(mockData))
      // let data2 = JSON.parse(JSON.stringify(mockData2))
      // data2.layoutDetailsDtos.push(this.tableOperate)
      this.config.formConfiguration = this.mockData.layoutDetailsDtos;
      // console.log(this.config)
      this.config.tableConfiguration = this.mockData2.layoutDetailsDtos;
      this.config.tableConfiguration.push(this.tableOperate);
      this.config.tableConfiguration.push(this.emptyColumn);
      // this.configurationArr = [mockData, mockData2]
      // console.log(this.configurationArr)
      this.getTableData({});
    },
    /**
     * doSearch（点击表单搜索按钮）
     */
    doSearch(valid, formData) {
      // console.log(valid, formData)
      this.formData = formData;
      this.getTableData({});
    },
    /**
     * 选择确定
     */
    ChooseConfirm() {
      //判断是否选中
      if (this.selectData.length == 0) {
        this.$message.warning("未选中数据!");
      } else if (this.selectData.length > 1) {
        this.$message.warning("只能选择一条数据!");
      } else {
        bus.$emit("selectData", this.selectData);
        this.$layer.close(this.layerid);
      }
    },
    handleAdd() {
      if (this.funcType == "client") {
        this.crud.url = "base/customer";
        this.crud.crudMethod.add = crudCustomer.add;
        this.crud.title = "客户";
        this.Clients = true;
        this.crud.toAdd();
      } else {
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
    // 请求客户数据
    getCustomer(query) {
      let params;
      if (Object.keys(query).length == 0) {
        params = {
          current: 1,
          size: 10,
          sort: ["id,desc"]
        };
      } else {
        params = query;
      }
      const cusUrl = "/base/customer";
      initData(cusUrl, params).then(res => {
        if (res.success) {
          res.data.content.forEach(item => {
            item.state = "SAVED";
          });
          this.tableData = res.data;
        }
      });
    },
    // 请求客户数据
    getSupplier(query) {
      let params;
      if (Object.keys(query).length == 0) {
        params = {
          current: 1,
          size: 10,
          sort: ["id,desc"]
        };
      } else {
        params = query;
      }
      const cusUrl = "/base/supplier";
      initData(cusUrl, params).then(res => {
        if (res.success) {
          res.data.content.forEach(item => {
            item.state = "SAVED";
          });
          this.tableData = res.data;
        }
      });
    }
  }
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
