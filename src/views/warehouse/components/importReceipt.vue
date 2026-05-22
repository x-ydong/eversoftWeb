<template>
  <div class="app-container">
    <div class="dynamicForm">
      <AdvancedForm
        :configuration="configuration"
        :configuration-arr="configurationArr"
        :delivery-button-data="buttonData"
        fun-type="search"
        @doSearch="doSearch"
        @doReset="doReset"
      />
      <AdvancedTable
        :configuration="tableConfiguration"
        :table-data="tableData"
        :table-height="550"
        :min-height="550"
        @queryTableData="getTableData"
        @selection_change="selectionChange"
        funType="search"
        ref="tabelRef"
        rowKey="resourceDetailsId"
      >
        <!-- 选择checkbox根据需要添加 -->
        <template slot="selection">
          <u-table-column
            type="selection"
            width="55"
            :reserve-selection="true"
          />
          <!-- <el-table-column label="操作" fixed="right" width="80">
            <template slot-scope="scope">
              <el-button
                size="mini"
                type="danger"
                @click="handleDelete(scope.row)"
                >作废</el-button
              >
              <el-button
                size="mini"
                type="danger"
                @click="handleOk(scope.row)"
                >完成</el-button
              >
            </template>
          </el-table-column> -->
        </template>
      </AdvancedTable>
    </div>
    <span class="dialog-footer">
      <el-button size="mini" @click="() => this.$layer.close(layerid)"
        >取 消</el-button
      >
      <el-button type="primary" size="mini" @click="ChooseConfirm"
        >确 定</el-button
      >
    </span>
  </div>
</template>

<script>
import AdvancedForm from "@/components/AdvancedForm";
import { findConfig, getSelectData } from "@/utils/configuration.js";
import * as OutStorageApi from "@/api/warehouse/outStorage";
import bus from "@/utils/bus";
import AdvancedTable from "@/components/AdvancedTable";
import * as InStorageApi from "@/api/warehouse/inStorage";
import * as purchaseOrderApi from "@/api/purchase/order";
import { clearDuplication } from "@/utils";
export default {
  name: "Purchase",
  components: {
    AdvancedForm,
    AdvancedTable,
  },
  props: {
    // 本弹窗的id
    layerid: {
      type: String,
      default: "",
    },
    // 请求资源类型
    storageStyle: {
      type: String,
      default: "",
    },
    // 出入库类型
    storageType: {
      type: String,
      default: "",
    },
    // 相关单位类型
    contactType: {
      type: String,
      default: "",
    },
    // 相关单位ID
    contactId: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      formData: {},
      configuration: [],
      tableConfiguration: [],
      tableOperate: {
        label: "操作",
        fieldName: "",
        inputType: "operate",
        width: 220,
        visible: true,
        buttonData: [
          {
            type: "primary",
            icon: "el-icon-view",
            handleType: "review",
            text: "查看",
            status: ["SAVED", "REVIEWED"],
          },
        ],
      },
      emptyColumn: {
        visible: true,
      },
      tableData: {},
      pager: {
        current: 1,
        size: 10,
      },
      that: this,
      configurationArr: [],
      buttonData: [
        {
          type: "success",
          icon: "el-icon-search",
          text: "搜索",
        },
        {
          type: "warning",
          icon: "el-icon-refresh-right",
          text: "重置",
        },
        {
          type: "primary",
          icon: "el-icon-edit",
          text: "编辑列",
        },
      ],
      selectData: [],
    };
  },
  created() {
    this.hanleLayoutData();
    bus.$on("refresh", this.layoutRefresh);
  },
  destroyed() {
    bus.$off("refresh");
  },
  mounted() {
    // 得到configuration后再请求
    getSelectData(this.configuration);
  },
  methods: {
    handleDelete(data) {
      // 作废（统一放入出库的js里面）
      let urlit = "";
      if (data.resourceType === "工单") {
        urlit = "/mes/work/delete";
      }
      if (data.resourceType === "销售单") {
        urlit = "/erp/sale_delivery/invalid";
      }
      // if (data.resourceType==="订单") {
      //   urlit="/erp/sale_order/invalid"
      // }
      if (data.resourceType === "采购单") {
        urlit = "/erp/pu-purchase-order/rejected";
      }
      // if (data.resourceType==="请购单") {
      //   urlit="/erp/purchase_requisition/invalid"
      // }
      // if (data.resourceType==="盘点单") {
      //   urlit="/erp/check_voucher/invalid"
      // }
      // if (data.resourceType==="调拨单") {
      //   urlit="/erp/trans_voucher/invalid"
      // }
      if (data.resourceType === "外协单") {
        urlit = "/mes/out/out";
      }
      if (data.resourceType === "物流单") {
        urlit = "/erp/transport/invalid";
      }
      if (data.resourceType === "复卷分切单") {
        urlit = "/erp/rc_roll_cut/invalid";
      }
      // if (data.resourceType==="PLM") {
      //   urlit="/plm/project/delete"
      // }
      // if (data.resourceType==="其他") {
      //   this.$message.warning("该单据无法作废")
      // }
      OutStorageApi.delit(urlit, data.resourceId)
        .then((res) => {
          if (res.success) {
            this.$message.success("作废成功");
            this.doReset();
          }
        })
        .catch(() => {});
    },
    handleOk(data) {
      // 完成（统一放入出库的js里面）
      let urlit = "";
      if (data.resourceType === "工单") {
        urlit = "/mes/work/checkFinish";
      }
      if (data.resourceType === "销售单") {
        urlit = "/erp/sale_delivery/query";
      }
      // if (data.resourceType==="订单") {
      //   urlit="/erp/sale_order/query"
      // }
      if (data.resourceType === "采购单") {
        urlit = "/erp/pu-purchase-order/rejected";
      }
      // if (data.resourceType==="请购单") {
      //   urlit="/erp/purchase_requisition/query"
      // }
      // if (data.resourceType==="盘点单") {
      //   urlit="/erp/check_voucher/query"
      // }
      // if (data.resourceType==="调拨单") {
      //   urlit="/erp/trans_voucher/query"
      // }
      if (data.resourceType === "外协单") {
        urlit = "/mes/out/out";
      }
      if (data.resourceType === "物流单") {
        urlit = "/erp/transport/query";
      }
      if (data.resourceType === "复卷分切单") {
        urlit = "/erp/rc_roll_cut/query";
      }
      // if (data.resourceType==="PLM") {
      //   urlit="/plm/project/delete"
      // }
      // if (data.resourceType==="其他") {
      //   this.$message.warning("该单据无法作废")
      // }
      OutStorageApi.ok(urlit, data.resourceId)
        .then((res) => {
          if (res.success) {
            this.$message.success("已完成");
            this.doReset();
          }
        })
        .catch(() => {});
    },
    /**
     * selectionChange
     */
    selectionChange(val) {
      this.selectData = val;
    },
    /**
     * doSearch（点击表单搜索按钮）
     */
    doSearch(valid, formData) {
      this.formData = formData;
      if (this.storageType == "in") {
        this.formData.inStorageStyle = this.storageStyle;
      } else {
        this.formData.outStorageStyle = this.storageStyle;
      }
      this.pager.current = 1;
      this.getTableData(this.pager);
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
    tableBtnClick(row, handleType) {},
    /**
     * 获取table数据
     */
    getTableData(pager) {
      if (this.storageType == "in") {
        // 入库
        this.formData.inStorageStyle = this.storageStyle;
        const params = Object.assign({}, pager, this.formData, {
          // 相关单位类型
          contactType: this.contactType,
          // 相关单位ID
          contactId: this.contactId,
        });
        // 出入库导入单据使用的同一个后端接口
        InStorageApi.inStorageReception(params)
          .then((res) => {
            if (res.success) {
              this.tableData = res.data;
              this.$nextTick(() => {
                setTimeout(() => {
                  if (this.tableData.content.length) {
                    this.tableData.content.forEach((item) => {
                      if (
                        this.selectData.find(
                          (it) =>
                            it.resourceDetailsId === item.resourceDetailsId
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
          })
          .catch(() => {});
      } else {
        // 出库
        this.formData.outStorageStyle = this.storageStyle;
        const params = Object.assign({}, pager, this.formData, {
          // 相关单位类型
          contactType: this.contactType,
          // 相关单位ID
          contactId: this.contactId,
        });
        // 出入库导入单据使用的同一个后端接口
        OutStorageApi.outStorageReception(params)
          .then((res) => {
            if (res.success) {
              this.tableData = res.data;
              this.$nextTick(() => {
                setTimeout(() => {
                  if (this.tableData.content.length) {
                    this.tableData.content.forEach((item) => {
                      if (
                        this.selectData.find(
                          (it) =>
                            it.resourceDetailsId === item.resourceDetailsId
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
          })
          .catch(() => {});
      }
    },
    /**
     * 自定义布局数据处理
     */
    hanleLayoutData() {
      let searchFromConfig = "";
      let tableConfig = "";
      if (this.storageType == "in") {
        // 获取查询表单配置数据
        searchFromConfig = findConfig("103");
        // 获取查询表格配置数据
        tableConfig = findConfig("104");
        switch (this.storageStyle) {
          case "领料还库":
            searchFromConfig = findConfig("781");
            tableConfig = findConfig("782");
            break;
          case "成品":
            searchFromConfig = findConfig("788");
            tableConfig = findConfig("789");
            break;
          case "销退":
            searchFromConfig = findConfig("795");
            tableConfig = findConfig("796");
            break;
          case "调拨":
            searchFromConfig = findConfig("802");
            tableConfig = findConfig("803");
            break;
          case "采购":
            searchFromConfig = findConfig("809");
            tableConfig = findConfig("810");
            break;
          case "盘盈":
            searchFromConfig = findConfig("816");
            tableConfig = findConfig("817");
            break;
          case "外协":
            searchFromConfig = findConfig("823");
            tableConfig = findConfig("824");
            break;
          case "其他":
            searchFromConfig = findConfig("830");
            tableConfig = findConfig("831");
            break;
          case "半成品":
            searchFromConfig = findConfig("898");
            tableConfig = findConfig("899");
            break;
          case "复卷分切":
            searchFromConfig = findConfig("968");
            tableConfig = findConfig("969");
            break;
          case "调整":
            searchFromConfig = findConfig("1163");
            tableConfig = findConfig("1164");
            break;
        }
      } else {
        // 获取查询表单配置数据
        searchFromConfig = findConfig("198");
        // 获取查询表格配置数据
        tableConfig = findConfig("199");
        switch (this.storageStyle) {
          case "生产领料":
            searchFromConfig = findConfig("838");
            tableConfig = findConfig("839");
            break;
          case "销售":
            searchFromConfig = findConfig("845");
            tableConfig = findConfig("846");
            break;
          case "调拨":
            searchFromConfig = findConfig("853");
            tableConfig = findConfig("854");
            break;
          case "采退":
            searchFromConfig = findConfig("860");
            tableConfig = findConfig("861");
            break;
          case "盘亏":
            searchFromConfig = findConfig("867");
            tableConfig = findConfig("868");
            break;
          case "外协领料":
            searchFromConfig = findConfig("874");
            tableConfig = findConfig("875");
            break;
          case "其他":
            searchFromConfig = findConfig("881");
            tableConfig = findConfig("882");
            break;
          case "半成品":
            searchFromConfig = findConfig("893");
            tableConfig = findConfig("894");
            break;
          case "复卷分切":
            searchFromConfig = findConfig("968");
            tableConfig = findConfig("969");
            break;
          case "托管领料":
            searchFromConfig = findConfig("981");
            tableConfig = findConfig("982");
            break;
        }
      }

      // 处理后数据(select数据+操作项添加)
      const searchFromCopy = JSON.parse(JSON.stringify(searchFromConfig));
      const tableConfigCopy = JSON.parse(JSON.stringify(tableConfig));
      // 添加空列填充，必须放在操作列上面
      tableConfigCopy.layoutDetailsDtos.push(this.emptyColumn);
      // tableConfigCopy.layoutDetailsDtos.push(this.tableOperate)
      this.configuration = searchFromCopy.layoutDetailsDtos;
      this.tableConfiguration = tableConfigCopy.layoutDetailsDtos;
      this.configurationArr = [searchFromConfig, tableConfig];
      this.getTableData(this.pager);
    },
    /**
     * 选择确定
     */
    ChooseConfirm() {
      // 判断是否选中
      if (this.selectData.length == 0) {
        this.$message.warning("未选中数据!");
      } else {
        const cid = this.selectData[0].contactId;
        for (let i = 0; i < this.selectData.length; i++) {
          if (cid !== this.selectData[i].contactId) {
            this.$message.warning("选中的相关单位必须一致!");
            return false;
          }
        }
        bus.$emit(
          "selectReceiptData",
          clearDuplication(this.selectData, "resourceDetailsId")
        );
        this.$layer.close(this.layerid);
      }
    },
    layoutRefresh() {
      this.hanleLayoutData();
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
