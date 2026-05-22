<template>
  <div class="app-container">
    <div class="dynamicForm">
      <!-- form -->
      <AdvancedForm
        formName="'searchForm'"
        @doSearch="doSearch"
        @doReset="doReset"
        :configuration="configuration"
        :configurationArr="configurationArr"
        :deliveryButtonData="buttonData"
        ref="searchForm"
        :funType="funType"
      />
      <div class="buttons">
        <el-button
          style="margin: 5px 0"
          v-for="(item, index) in buttonList"
          :key="index"
          :type="item.col"
          size="mini"
          :icon="item.type == 'add' ? 'el-icon-plus' : ''"
          @click="handleClick(item.type)"
          >{{ item.text }}</el-button
        >
      </div>
      <!-- table -->
      <AdvancedForm
        @tableBtnClick="getSaleOrderAccordingToId"
        :configuration="tableConfiguration"
        :tableData="tableData"
        @queryTableData="getTableData"
        @selection_change="selectionChange"
        @cell_change="handleTableChange"
        v-loading="loading"
        :pager.sync="pager"
        funType="search"
      >
        <!-- 选择checkbox根据需要添加 -->
        <!-- <template slot="selection">
          <el-table-column
            type="selection"
            width="55"
          />
        </template> -->
      </AdvancedForm>
    </div>
  </div>
</template>

<script>
import AdvancedForm from "@/components/AdvancedForm";
import AccessoryUpload from "@/components/AccessoryUpload";
import AddEditReview from "./components/AddEditReview.vue";
import { findConfig, getSelectData } from "@/utils/configuration.js";
import { productionProcess, getWorkLog, tableData } from "@/api/order";
import bus from "@/utils/bus";
import { defaultWindowSize, iframeLocation } from "@/utils/index.js";
export default {
  name: "ProductionProcess",
  components: {
    AdvancedForm,
    AddEditReview,
    AccessoryUpload,
  },
  data() {
    return {
      clientDialogVisible: false,
      funcType: "client",
      formData: {},
      configuration: [],
      tableConfiguration: [],
      tableOperate: {
        label: "操作",
        fieldName: "",
        inputType: "operate",
        width: 120,
        visible: true,
        buttonData: [
          {
            type: "primary",
            icon: "el-icon-view",
            handleType: "review",
            text: "进程日志",
          },
        ],
      },
      tableData: {},
      // 自定义按钮
      buttonList: [
        // {
        //   col: "primary",
        //   type: "add",
        //   text: "新增"
        // }
      ],
      that: this,
      configurationArr: [],
      buttonData: [],
      reviewData: {},
      emptyColumn: {
        visible: true,
      },
      loading: true,
      pager: { current: 1, size: 10 },
      funType: "search",
    };
  },
  created() {
    this.hanleLayoutData();
    // this.hanleLayoutData_add()
    bus.$on("refresh", this.hanleLayoutData);
  },
  mounted() {
    //得到configuration后再请求,下拉数据
    // getSelectData(this.configuration);
  },
  methods: {
    /**
     * doSearch（点击表单搜索按钮）
     */
    doSearch(valid, formData) {
      let result = this.$refs["searchForm"].validateFormData();
      // console.log(valid, formData)
      this.formData = formData;
      this.pager.current = 1;
      this.getTableData({ current: 1, size: 10 });
    },
    /**
     * doReset（重置表单）
     */
    doReset() {
      this.pager.current = 1;
      this.getTableData(this.pager);
    },
    /**
     * tableBtnClick（点击table操作按钮）
     */
    tableBtnClick(row, handleType) {
      this.$layer.iframe({
        content: {
          content: AddEditReview,
          parent: this,
          data: {
            orderId: row.id,
            orderState: row.state,
          },
        },
        area: defaultWindowSize(),
        title: "附件管理",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(),
        maxmin: false,
        resize: true,
      });
    },
    /**
     * 获取table数据
     */
    getTableData(pager) {
      let params = Object.assign({}, pager, this.formData);
      productionProcess(params)
        .then((res) => {
          if (res.success) {
            this.tableData = res.data;
            this.loading = false;
          }
        })
        .catch(() => {})
        .finally(() => {
          this.loading = false;
        });
    },
    /**
     * 订单管理-自定义布局数据处理
     */
    hanleLayoutData() {
      //原始数据
      let mockData = findConfig("885");
      let mockData2 = findConfig("886");
      //处理后数据(select数据+操作项添加)
      let data1 = JSON.parse(JSON.stringify(mockData));
      let data2 = JSON.parse(JSON.stringify(mockData2));
      data2.layoutDetailsDtos.push(this.tableOperate);
      data2.layoutDetailsDtos.push(this.emptyColumn);
      this.configuration = data1.layoutDetailsDtos;
      // console.log(this.configuration);
      this.tableConfiguration = data2.layoutDetailsDtos;
      this.configurationArr = [mockData, mockData2];
      // console.log(this.configurationArr)
      this.pager.current = 1;
      this.getTableData({ current: 1, size: 10 });
      getSelectData(this.configuration);
    },
    /**
     * selectionChange
     */
    selectionChange(val) {
      // console.log(val)
    },
    /**
     * 修改table单元格
     */
    handleTableChange(val, tableData) {
      // console.log(val, tableData)
    },
    // click查看按钮拿数据
    getSaleOrderAccordingToId(row) {
      const query = {
        workId: row.workId,
        saleDId: row.saleDId
      };
      const route = this.$store.state.tagsView.visitedViews.find(
        (item) => item.name == "ProductionProcessReceipt"
      );
      if (route) {
        this.$store
          .dispatch("tagsView/delView", route)
          .then(({ visitedViews }) => {
            this.$router.push({ name: "ProductionProcessReceipt", query });
          });
      } else {
        this.$router.push({ name: "ProductionProcessReceipt", query });
      }
    },
  },
};
</script>
<style lang="scss" scoped>
.buttons {
  display: flex;
  justify-content: flex-start;
}
</style>
